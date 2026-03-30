import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { sessionId } = await req.json();
    if (!sessionId) {
      return new Response(JSON.stringify({ error: "Missing sessionId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Fetch session + case data via FK join
    const { data: session } = await supabase
      .from("sessions")
      .select("*, cases(*)")
      .eq("id", sessionId)
      .single();

    if (!session) {
      return new Response(JSON.stringify({ error: "Session not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch transcript entries ordered by timestamp
    const { data: transcript } = await supabase
      .from("transcript_entries")
      .select("*")
      .eq("session_id", sessionId)
      .order("timestamp_offset", { ascending: true });

    if (!transcript?.length) {
      return new Response(JSON.stringify({ error: "No transcript found" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Format transcript for Gemini
    const transcriptText = transcript
      .map(
        (e: Record<string, unknown>) =>
          `[${(e.role as string).toUpperCase()}]: ${e.content}`,
      )
      .join("\n\n");

    // Count previous attempts for this user+case to determine attempt_number
    const { count: prevAttempts } = await supabase
      .from("feedback")
      .select("*", { count: "exact", head: true })
      .eq("user_id", session.user_id)
      .eq("case_id", session.case_id);

    const attemptNumber = (prevAttempts ?? 0) + 1;

    // Call Gemini API
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${Deno.env.get("GOOGLE_API_KEY")}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are an expert case interview evaluator. Analyze the following case interview transcript and produce a structured evaluation.

CASE: ${session.cases.title}
COMPANY: ${session.cases.company}
TYPE: ${session.cases.type}
DESCRIPTION: ${session.cases.description}

TRANSCRIPT:
${transcriptText}

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "overall_score": <number 0-100>,
  "dimensions": [
    { "name": "Structuring", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Quantitative", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Business Acumen", "score": <number 0-100>, "comment": "<2-3 sentences>" },
    { "name": "Presence", "score": <number 0-100>, "comment": "<2-3 sentences>" }
  ],
  "executive_summary": "<3-4 sentences summarizing overall performance>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "next_steps": ["<next step 1>", "<next step 2>", "<next step 3>"],
  "annotations": [
    { "entry_index": <0-based index in transcript>, "type": "strength|correction|insight", "text": "<brief annotation>" }
  ]
}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
      },
    );

    const geminiData = await geminiResponse.json();
    const feedbackText =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!feedbackText) {
      console.error("Gemini response:", JSON.stringify(geminiData));
      return new Response(
        JSON.stringify({ error: "Gemini returned no content" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const feedback = JSON.parse(feedbackText);

    // Insert feedback record
    const { error: insertError } = await supabase.from("feedback").insert({
      session_id: sessionId,
      case_id: session.case_id,
      user_id: session.user_id,
      attempt_number: attemptNumber,
      attempt_date: new Date().toISOString().split("T")[0],
      overall_score: feedback.overall_score,
      dimensions: feedback.dimensions,
      executive_summary: feedback.executive_summary,
      strengths: feedback.strengths,
      improvements: feedback.improvements,
      next_steps: feedback.next_steps,
    });

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Write annotations to transcript entries
    if (feedback.annotations?.length) {
      for (const ann of feedback.annotations) {
        const entry = transcript[ann.entry_index];
        if (entry) {
          await supabase
            .from("transcript_entries")
            .update({ annotation: { type: ann.type, text: ann.text } })
            .eq("id", entry.id);
        }
      }
    }

    // Update session status to completed
    await supabase
      .from("sessions")
      .update({ status: "completed" })
      .eq("id", sessionId);

    return new Response(
      JSON.stringify({ success: true, attemptNumber }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Internal error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
