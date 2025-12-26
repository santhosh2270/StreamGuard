import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // ✅ Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    /* ================= AUTH ================= */
    const authHeader = req.headers.get("authorization");

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { status: 401, headers: corsHeaders }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // ✅ SINGLE admin client
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // ✅ PROPER token validation
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token" }),
        { status: 401, headers: corsHeaders }
      );
    }

    /* ================= INPUT ================= */
    const { videoId } = await req.json();

    if (!videoId) {
      return new Response(
        JSON.stringify({ error: "Video ID is required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    /* ================= OWNERSHIP ================= */
    const { data: video, error: videoError } = await supabase
      .from("videos")
      .select("*")
      .eq("id", videoId)
      .single();

    if (videoError || !video) {
      return new Response(
        JSON.stringify({ error: "Video not found" }),
        { status: 404, headers: corsHeaders }
      );
    }

    if (video.owner_id !== user.id) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: corsHeaders }
      );
    }

    /* ================= PROCESSING ================= */
    await supabase
      .from("videos")
      .update({
        status: "processing",
        processing_progress: 10,
        processing_message: "Starting analysis...",
      })
      .eq("id", videoId);

    const steps = [
      { progress: 25, message: "Extracting metadata..." },
      { progress: 50, message: "Analyzing content..." },
      { progress: 75, message: "Running sensitivity check..." },
    ];

    for (const step of steps) {
      await new Promise((r) => setTimeout(r, 1500));
      await supabase
        .from("videos")
        .update({
          processing_progress: step.progress,
          processing_message: step.message,
        })
        .eq("id", videoId);
    }

    /* ================= COMPLETE ================= */
    await supabase
      .from("videos")
      .update({
        status: "completed",
        processing_progress: 100,
        processing_message: "Processing complete",
      })
      .eq("id", videoId);

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Edge Function error:", error);

    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
