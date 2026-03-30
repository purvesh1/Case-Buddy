import {
  AccessToken,
  RoomServiceClient,
  AgentDispatchClient,
} from "livekit-server-sdk";
import { getAuthUser } from "@/lib/supabase/auth";
import { getCaseById } from "@/db/queries/cases";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, caseId } = await req.json();
  if (!sessionId || !caseId) {
    return NextResponse.json(
      { error: "Missing sessionId or caseId" },
      { status: 400 }
    );
  }

  const caseData = await getCaseById(caseId);
  if (!caseData) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }

  const apiKey = process.env.LIVEKIT_API_KEY!;
  const apiSecret = process.env.LIVEKIT_API_SECRET!;
  const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL!;
  const httpUrl = wsUrl.replace("wss://", "https://");

  const roomName = `session-${sessionId}`;

  const roomMetadata = JSON.stringify({
    sessionId,
    caseId,
    caseTitle: caseData.title,
    caseInstructions: caseData.aiInstructions || caseData.description,
  });

  // Create room with timeout to prevent orphaned rooms
  const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);
  await roomService.createRoom({
    name: roomName,
    emptyTimeout: 120,
  });

  // Dispatch agent with metadata (accessible via ctx.job.metadata in the agent)
  const dispatchClient = new AgentDispatchClient(httpUrl, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, "case-buddy", {
    metadata: roomMetadata,
  });

  // Create access token for the participant
  const at = new AccessToken(apiKey, apiSecret, {
    identity: authUser.id,
    name: authUser.email ?? "Candidate",
  });

  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
  });

  const token = await at.toJwt();

  return NextResponse.json({ token, wsUrl, roomName });
}
