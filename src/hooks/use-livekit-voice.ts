"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Room,
  RoomEvent,
  ConnectionState,
  Track,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
  type TrackPublication,
  type Participant,
} from "livekit-client";
import type { VoiceState } from "@/types";

interface UseLiveKitVoiceOptions {
  token: string;
  wsUrl: string;
}

const BAR_COUNT = 48;
const ANALYSER_FFT_SIZE = 128;
const IDLE_AMPLITUDE = 0.03;

const SILENT_AMPLITUDES = Array.from({ length: BAR_COUNT }, () => IDLE_AMPLITUDE);

export function useLiveKitVoice({ token, wsUrl }: UseLiveKitVoiceOptions) {
  const [state, setState] = useState<VoiceState>("idle");
  const [amplitudes, setAmplitudes] = useState<number[]>(() =>
    Array(BAR_COUNT).fill(0.02),
  );
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const roomRef = useRef<Room | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioElRef = useRef<HTMLMediaElement | null>(null);
  const rafRef = useRef<number>(0);

  // Animate amplitudes from analyser or fallback
  const animate = useCallback(() => {
    const analyser = analyserRef.current;
    if (analyser) {
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);

      // Downsample to BAR_COUNT bars
      const step = Math.floor(data.length / BAR_COUNT) || 1;
      const bars: number[] = [];
      for (let i = 0; i < BAR_COUNT; i++) {
        const idx = Math.min(i * step, data.length - 1);
        bars.push(data[idx] / 255);
      }
      setAmplitudes(bars);
    } else {
      setAmplitudes(SILENT_AMPLITUDES);
    }
    rafRef.current = requestAnimationFrame(animate);
  }, []);

  // Attach Web Audio analyser to agent audio track
  const attachAnalyser = useCallback(
    (publication: RemoteTrackPublication) => {
      const track = publication.track;
      if (!track || track.kind !== Track.Kind.Audio) return;

      const mediaStream = new MediaStream([
        track.mediaStreamTrack,
      ]);

      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(mediaStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = ANALYSER_FFT_SIZE;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);

      audioCtxRef.current = ctx;
      sourceRef.current = source;
      analyserRef.current = analyser;
    },
    [],
  );

  const detachAnalyser = useCallback(() => {
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    analyserRef.current = null;
    if (audioCtxRef.current?.state !== "closed") {
      audioCtxRef.current?.close();
    }
    audioCtxRef.current = null;
  }, []);

  // Toggle local microphone mute
  const toggleMute = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const enabled = room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(!enabled);
    setIsMuted(enabled); // was enabled, now muted
  }, []);

  // Disconnect helper
  const disconnect = useCallback(() => {
    const room = roomRef.current;
    if (room) {
      room.disconnect();
    }
    audioElRef.current?.remove();
    audioElRef.current = null;
    detachAnalyser();
    cancelAnimationFrame(rafRef.current);
    setState("idle");
    setIsConnected(false);
    setIsMuted(false);
    setAmplitudes(Array(BAR_COUNT).fill(0.02));
  }, [detachAnalyser]);

  // Main connection effect
  useEffect(() => {
    if (!token || !wsUrl) return;

    const room = new Room();
    roomRef.current = room;

    // Connection state tracking
    room.on(RoomEvent.ConnectionStateChanged, (connectionState: ConnectionState) => {
      const connected = connectionState === ConnectionState.Connected;
      setIsConnected(connected);
      if (connected) {
        setState("listening");
      } else if (connectionState === ConnectionState.Disconnected) {
        setState("idle");
        setIsConnected(false);
        detachAnalyser();
      }
    });

    // Detect agent speaking via audio track subscription
    room.on(
      RoomEvent.TrackSubscribed,
      (
        track: RemoteTrack,
        publication: RemoteTrackPublication,
        participant: RemoteParticipant,
      ) => {
        console.log("[lk] TrackSubscribed:", track.kind, participant.identity);
        if (track.kind === Track.Kind.Audio) {
          setState("speaking");
          // Attach track to DOM for audio playback
          const el = track.attach();
          el.style.display = "none";
          document.body.appendChild(el);
          audioElRef.current = el;
          attachAnalyser(publication);
        }
      },
    );

    room.on(
      RoomEvent.TrackUnsubscribed,
      (
        track: RemoteTrack,
        publication: RemoteTrackPublication,
        participant: RemoteParticipant,
      ) => {
        if (track.kind === Track.Kind.Audio) {
          setState("listening");
          // Detach track from DOM
          track.detach().forEach((el) => el.remove());
          audioElRef.current = null;
          detachAnalyser();
        }
      },
    );

    // Detect when agent stops speaking (track muted) to switch back to listening
    room.on(
      RoomEvent.TrackMuted,
      (publication: TrackPublication, participant: Participant) => {
        console.log("[lk] TrackMuted:", publication.kind, participant.identity);
        if (publication.kind === Track.Kind.Audio && participant !== room.localParticipant) {
          setState("listening");
        }
      },
    );

    room.on(
      RoomEvent.TrackUnmuted,
      (publication: TrackPublication, participant: Participant) => {
        console.log("[lk] TrackUnmuted:", publication.kind, participant.identity);
        if (publication.kind === Track.Kind.Audio && participant !== room.localParticipant) {
          setState("speaking");
        }
      },
    );

    // Log all participant events for debugging
    room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
      console.log("[lk] ParticipantConnected:", participant.identity);
    });

    room.on(RoomEvent.TrackPublished, (publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      console.log("[lk] TrackPublished:", publication.kind, participant.identity);
    });

    // Connect and publish microphone
    room
      .connect(wsUrl, token)
      .then(async () => {
        console.log("[lk] connected, participants:", room.remoteParticipants.size);
        // Retry mic publish — engine may not be fully ready on first attempt
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            await room.localParticipant.setMicrophoneEnabled(true);
            break;
          } catch (err) {
            console.warn(`[lk] mic publish attempt ${attempt + 1} failed, retrying...`, err);
            await new Promise((r) => setTimeout(r, 1000));
          }
        }
        // Ensure browser allows audio playback (handles autoplay policy)
        await room.startAudio();
        console.log("[lk] mic enabled, audio started");
      })
      .catch((err) => {
        console.error("[lk] connection failed:", err);
        setState("idle");
      });

    // Start animation loop
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      detachAnalyser();
      room.disconnect();
      roomRef.current = null;
    };
  }, [token, wsUrl, attachAnalyser, detachAnalyser, animate]);

  return { state, amplitudes, isConnected, isMuted, disconnect, toggleMute };
}
