import { feedPlugin } from "@11ty/eleventy-plugin-rss";

export default function (eleventyConfig) {
  // Archivos que se copian tal cual
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/CNAME");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  // Favicon por defecto (Build-a-verse) para páginas sin <link rel="icon">, como el capítulo 1
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  // Libro interactivo del Compás Anímico (página autónoma) → /compas-animico/libro/
  eleventyConfig.addPassthroughCopy({ "src/_libro-compas": "compas-animico/libro" });
  eleventyConfig.ignores.add("src/_libro-compas/**");
  // Lecturas: El jardinero de Tagore (página autónoma) → /lecturas/el-jardinero/
  eleventyConfig.addPassthroughCopy({ "src/_lecturas-jardinero": "lecturas/el-jardinero" });
  eleventyConfig.ignores.add("src/_lecturas-jardinero/**");
  // Lecturas: Cuentos de Zhuangzi (página autónoma, en proceso) → /lecturas/zhuangzi/
  eleventyConfig.addPassthroughCopy({ "src/_lecturas-zhuangzi": "lecturas/zhuangzi" });
  eleventyConfig.ignores.add("src/_lecturas-zhuangzi/**");

  // Tanmayo: la puerta «Atlas de lo viviente» (página autónoma) → /tanmayo/
  // Se genera desde project-files projects/tanmayo/outputs/taller-puerta/fuente (build.py <repo>).
  // El mapa conceptual anterior vive en /tanmayo/mapa/.
  eleventyConfig.addPassthroughCopy({ "src/_tanmayo-puerta/index.html": "tanmayo/index.html" });
  eleventyConfig.ignores.add("src/_tanmayo-puerta/**");
  // Tanmayo: la pecera de pensadores (página autónoma) → /tanmayo/pecera/
  eleventyConfig.addPassthroughCopy({ "src/_tanmayo-pecera": "tanmayo/pecera" });
  eleventyConfig.ignores.add("src/_tanmayo-pecera/**");

  // Build-a-verse: Organizar(nos), edición interactiva, capítulo 1 (página autónoma) → /build-a-verse/organizarnos/capitulo-1/
  eleventyConfig.addPassthroughCopy({ "src/_build-a-verse-capitulo-1": "build-a-verse/organizarnos/capitulo-1" });
  eleventyConfig.ignores.add("src/_build-a-verse-capitulo-1/**");
  // Build-a-verse: Organizar(nos), versión instalable (PWA, sin enlazar) → /build-a-verse/organizarnos/app/
  // Fuente: agilidad-organizacional/post-it-world/app/instalable (gen_instalable.py)
  eleventyConfig.addPassthroughCopy({ "src/_build-a-verse-app": "build-a-verse/organizarnos/app" });
  eleventyConfig.ignores.add("src/_build-a-verse-app/**");

  // Material de clase (página autónoma, cifrada y sin enlazar) → /clase/s06-s08/
  eleventyConfig.addPassthroughCopy({ "src/_clase-s06-s08": "clase/s06-s08" });
  eleventyConfig.ignores.add("src/_clase-s06-s08/**");

  // Open Lab · GPO II: casos para celular (páginas autónomas) → /open-lab/gpo-2/<caso>/. El menú es src/open-lab-gpo-2.njk
  // Fuente: actualizacion-clases/ops2-estrategia/2-preparacion-docente/semana-1/capitulo-movil/fuente (gen.py <repo>)
  for (const caso of ["proveedores", "timbuk2", "ikea", "pizza-usa", "producto-proceso", "casino", "kristens-1", "kristens-2", "tesla"]) {
    eleventyConfig.addPassthroughCopy({ [`src/_open-lab-${caso}`]: `open-lab/gpo-2/${caso}` });
    eleventyConfig.ignores.add(`src/_open-lab-${caso}/**`);
  }

  // Feed RSS/Atom de Anotaciones → /feed.xml
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "anotaciones", limit: 30 },
    metadata: {
      language: "es",
      title: "Anotaciones — Sergio Guevara",
      subtitle: "Sistemas, complejidad, tiempo y ser.",
      base: "https://sguevara.com/",
      author: { name: "Sergio Guevara Guitián" },
    },
  });

  // Fecha en español: "19 oct 2026"
  eleventyConfig.addFilter("fecha", (d) =>
    new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d))
  );
  eleventyConfig.addFilter("fechaISO", (d) => new Date(d).toISOString().slice(0, 10));

  // N° de la nota según su orden de publicación (la primera es N°01)
  eleventyConfig.addFilter("numero", (coleccion, url) => {
    const i = (coleccion || []).findIndex((p) => p.url === url);
    return i < 0 ? "" : "N°" + String(i + 1).padStart(2, "0");
  });

  // Minutos de lectura (~200 palabras por minuto)
  eleventyConfig.addFilter("lectura", (html) => {
    const palabras = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(palabras / 200));
  });

  // "Sistemas" → "sistemas" para clases CSS
  eleventyConfig.addFilter("slugTema", (t) => String(t || "").toLowerCase());

  eleventyConfig.addFilter("recientes", (arr, n) => (arr || []).slice().reverse().slice(0, n));

  // Inicio: primero las notas con "destacada: true", luego las más recientes hasta completar n
  eleventyConfig.addFilter("paraInicio", (arr, n) => {
    const todas = (arr || []).slice().reverse();
    const dest = todas.filter((p) => p.data.destacada === true);
    const resto = todas.filter((p) => p.data.destacada !== true);
    return dest.concat(resto).slice(0, n);
  });

  // Inicio (landing): la más reciente + la destacada más reciente (si existe y es otra)
  eleventyConfig.addFilter("ultimaYDestacada", (arr) => {
    const todas = (arr || []).slice().reverse();
    if (!todas.length) return [];
    const ultima = todas[0];
    const dest = todas.find((p) => p.data.destacada === true && p !== ultima);
    return dest ? [ultima, dest] : [ultima];
  });

  // Etiquetas: acepta lista [a, b] o texto "a, b"; devuelve lista limpia
  eleventyConfig.addFilter("listaEtiquetas", (e) => {
    if (!e) return [];
    const arr = Array.isArray(e) ? e : String(e).split(",");
    return arr.map((x) => String(x).trim()).filter(Boolean);
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
