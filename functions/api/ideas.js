// 1. GET Request: Ideas ලබා ගැනීම (Search සහ Category filter සමඟ)
export async function onRequestGet({ request, env }) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";
    const categoryId = url.searchParams.get("category") || "";
    const onlyFavorites = url.searchParams.get("favorites") === "true";

    // Tables දෙක (ideas සහ categories) එකතු කරන JOIN Query එක
    let query = `
      SELECT ideas.*, categories.name AS category_name 
      FROM ideas 
      LEFT JOIN categories ON ideas.category_id = categories.id 
      WHERE 1=1
    `;
    const params = [];

    // Search වචනයක් තියෙනවා නම් query එකට එකතු කිරීම
    if (search) {
      query += ` AND (ideas.title LIKE ? OR ideas.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    // Category එකක් තෝරලා තියෙනවා නම් query එකට එකතු කිරීම
    if (categoryId) {
      query += ` AND ideas.category_id = ?`;
      params.push(categoryId);
    }

    // Favorites පමණක් පෙන්වන්න කියලා තියෙනවා නම්
    if (onlyFavorites) {
      query += ` AND ideas.is_favorite = 1`;
    }

    query += ` ORDER BY ideas.created_at DESC`;

    const { results } = await env.DB.prepare(query).bind(...params).all();
    
    // Categories ලැයිස්තුවත් frontend එකට යවමු (Dropdown එකට ඕන වෙන නිසා)
    const { results: categories } = await env.DB.prepare("SELECT * FROM categories").all();

    return Response.json({ ideas: results, categories });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

// 2. POST Request: අලුත් Idea එකක් Database එකට ඇතුළත් කිරීම
export async function onRequestPost({ request, env }) {
  try {
    const { title, description, category_id } = await request.json();

    if (!title) {
      return Response.json({ error: "Title එක අනිවාර්යයි!" }, { status: 400 });
    }

    const result = await env.DB.prepare(
      "INSERT INTO ideas (title, description, category_id) VALUES (?, ?, ?)"
    )
      .bind(title, description || "", category_id || 1)
      .run();

    return Response.json({ success: true, id: result.meta.last_row_id }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}