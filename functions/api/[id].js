// 1. PATCH Request: Favorite (තරු ලකුණ) හෝ Status එක Update කිරීම
export async function onRequestPatch({ request, params, env }) {
  try {
    const id = params.id;
    const body = await request.json();

    // Favorite toggle කරනවා නම්
    if (body.is_favorite !== undefined) {
      await env.DB.prepare("UPDATE ideas SET is_favorite = ? WHERE id = ?")
        .bind(body.is_favorite ? 1 : 0, id)
        .run();
    }

    // Status එක (pending / in-progress / published) වෙනස් කරනවා නම්
    if (body.status !== undefined) {
      await env.DB.prepare("UPDATE ideas SET status = ? WHERE id = ?")
        .bind(body.status, id)
        .run();
    }

    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

// 2. DELETE Request: Idea එකක් මකා දැමීම
export async function onRequestDelete({ params, env }) {
  try {
    const id = params.id;
    await env.DB.prepare("DELETE FROM ideas WHERE id = ?").bind(id).run();
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}