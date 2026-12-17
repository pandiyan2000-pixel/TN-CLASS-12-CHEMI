export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI generation is not configured" });
  const allowed = ["Metallurgy","p-Block Elements – I","p-Block Elements – II","Transition and Inner Transition Elements","Coordination Chemistry","Solid State","Chemical Kinetics","Ionic Equilibrium","Electro Chemistry","Surface Chemistry","Hydroxy Compounds and Ethers","Carbonyl Compounds and Carboxylic Acids","Organic Nitrogen Compounds","Biomolecules","Chemistry in Everyday Life"];
  const { chapters, counts = {}, difficulty = "Mixed" } = req.body || {};
  if (!Array.isArray(chapters) || chapters.length < 1 || chapters.length > 15 || chapters.some(c => !allowed.includes(c))) return res.status(400).json({ error: "Invalid chapter selection" });
  const total = [1,2,3,5].reduce((s,m)=>s+Math.max(0,Math.min(20,Number(counts[m])||0)),0);
  if (total < 1 || total > 60) return res.status(400).json({ error: "Select between 1 and 60 generated questions" });
  const prompt = `Create exactly ${total} original Tamil Nadu State Board Class XII Chemistry practice questions in English. Chapters: ${chapters.join(", ")}. Difficulty: ${difficulty}. Distribute by marks using this count: 1 mark=${counts[1]||0}, 2 marks=${counts[2]||0}, 3 marks=${counts[3]||0}, 5 marks=${counts[5]||0}. Use scientifically accurate textbook-level content. Return JSON only: {"questions":[{"chapter":"one of the supplied chapter names","marks":1,"question":"...","options":["A","B","C","D"],"correct":"A","difficulty":"Easy","answer":"..."}]}. For non-1-mark questions, options must be []. Include a concise model answer. Do not claim questions are official board questions.`;
  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.4, response_format: { type: "json_object" }, messages: [{ role: "system", content: "You are a careful Tamil Nadu Class XII Chemistry question-paper setter. Follow the requested schema exactly." }, { role: "user", content: prompt }] }) });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(502).json({ error: data.error?.message || "AI provider request failed" });
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    if (!Array.isArray(parsed.questions)) return res.status(502).json({ error: "AI response did not contain a question list" });
    const questions = parsed.questions.filter(q => allowed.includes(q.chapter) && [1,2,3,5].includes(Number(q.marks)) && q.question && q.answer).map(q => ({ chapter:q.chapter, marks:Number(q.marks), question:String(q.question), options:Number(q.marks)===1 && Array.isArray(q.options) ? q.options.slice(0,4).map(String) : [], correct:String(q.correct||""), difficulty:String(q.difficulty||difficulty), answer:String(q.answer), origin:"generated" }));
    return res.status(200).json({ questions });
  } catch (error) { return res.status(500).json({ error: "Unable to generate questions" }); }
}
