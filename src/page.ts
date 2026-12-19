import type { NewsItem } from "./news";
import { publicUrl, spanishSections, translate, type Locale } from "./i18n";

function languageSwitch(locale: Locale, path: string): string {
  return `<div class="language-switch" role="group" aria-label="${translate(locale, "Language", "Idioma")}">${(["en", "es"] as const).map((lang) => `<a class="language-option" href="${publicUrl(path, lang)}" lang="${lang}" hreflang="${lang}"${locale === lang ? ' aria-current="true"' : ""}>${lang === "en" ? "English" : "Español"}</a>`).join('<span aria-hidden="true"> / </span>')}</div>`;
}

function js(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function clientSetup(locale: Locale): string {
  return `var locale = ${js(locale)};
  try {
    var savedScroll = sessionStorage.getItem('lang-scroll');
    if (savedScroll !== null) {
      sessionStorage.removeItem('lang-scroll');
      window.scrollTo(0, parseInt(savedScroll, 10) || 0);
    }
  } catch (e) {}
  document.querySelectorAll('.language-option').forEach(function (link) {
    link.addEventListener('click', function () {
      link.hash = location.hash;
      try { sessionStorage.setItem('lang-scroll', String(window.scrollY)); } catch (e) {}
    });
  });
  document.querySelectorAll('form input, form select, form textarea').forEach(function (field) {
    field.addEventListener('input', function () { field.setCustomValidity(''); });
    field.addEventListener('change', function () { field.setCustomValidity(''); });
    field.addEventListener('invalid', function () {
      if (field.validity.customError) return;
      var message = field.validity.valueMissing ? ${js(translate(locale, "Please complete this required field.", "Complete este campo obligatorio."))}
        : field.validity.typeMismatch ? ${js(translate(locale, "Please enter a valid email address.", "Ingrese un correo electrónico válido."))}
        : ${js(translate(locale, "Please check this field's value and length.", "Revise el valor y la longitud de este campo."))};
      field.setCustomValidity(message);
    });
  });`;
}

function displayRelationship(value: string, locale: Locale): string {
  const labels: Record<string, string> = { "Parent/Guardian": "Madre, padre o tutor", Educator: "Educador/a", Student: "Estudiante", "Community Member": "Miembro de la comunidad" };
  return locale === "es" ? labels[value] ?? value : value;
}
import { BPS_SCHOOLS, GRADE_LEVELS } from "./signing";

function checkboxGrid(name: string, options: { value: string; label: string }[], scroll = false, label = name): string {
  return `<div class="check-grid${scroll ? " check-grid-scroll" : ""}" role="group" aria-label="${esc(label)}">${options
    .map(
      (o) =>
        `<label class="checkbox"><input type="checkbox" name="${name}" value="${esc(o.value)}"><span>${esc(o.label)}</span></label>`
    )
    .join("")}</div>`;
}

export interface PublicTestimonial {
  name: string;
  relationship: string;
  text: string;
  submittedAt: string;
  anonymous?: boolean;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function src(url: string, label?: string): string {
  return ` <a class="cite" href="${url}" target="_blank" rel="noopener">[${label ?? "source"}]</a>`;
}

function renderTestimonialCard(t: PublicTestimonial, locale: Locale, hidden = false): string {
  const date = new Date(t.submittedAt);
  const when = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(locale === "es" ? "es-US" : "en-US", { month: "short", year: "numeric" });
  const meta = [esc(displayRelationship(t.relationship, locale)), when].filter(Boolean).join(" · ");
  return `<figure class="voice-card"${hidden ? ' aria-hidden="true"' : ""}>
  <blockquote>${esc(t.text)}</blockquote>
  <figcaption>${esc(t.anonymous ? translate(locale, "Anonymous", "Anónimo/a") : t.name)}${meta ? `<span class="voice-meta">${meta}</span>` : ""}</figcaption>
</figure>`;
}

function renderTestimonials(testimonials: PublicTestimonial[], locale: Locale, panelClass = "voices-panel"): string {
  if (testimonials.length === 0) {
    return `<p class="sidebar-note">${translate(locale, "No stories published yet. Be the first to share your family's experience.", "Aún no hay experiencias publicadas. Sea la primera persona en compartir la de su familia.")}</p>`;
  }
  return `<div class="${panelClass}">${testimonials
    .map((t) => renderTestimonialCard(t, locale))
    .join("\n")}</div>`;
}

function renderNews(items: NewsItem[], locale: Locale): string {
  return `<div class="sidebar-card">
    <h3>${translate(locale, "In the News: Bellingham Schools", "En las noticias: escuelas de Bellingham")}</h3>
    <ul class="related-links news-links">${items
      .map((n) => {
        const d = new Date(n.date);
        const when = isNaN(d.getTime())
          ? ""
          : d.toLocaleDateString(locale === "es" ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" });
        return `<li>
        <a href="${esc(n.url)}" target="_blank" rel="noopener">
          ${esc(n.title)}
          <span class="src">${esc(n.source)}${when ? ` · ${when}` : ""}</span>
        </a>
      </li>`;
      })
      .join("\n")}</ul>
    <p class="sidebar-note">${translate(locale, "Recent education coverage from local outlets.", "Noticias recientes sobre educación de medios locales. Titulares en su idioma original.")}</p>
  </div>`;
}

export function renderPage(turnstileEnabled: boolean, turnstileSiteKey: string, testimonials: PublicTestimonial[] = [], news: NewsItem[] = [], locale: Locale = "en", isMobile = false): string {
  const t = (en: string, es: string) => translate(locale, en, es);
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t("Restore Meaningful K-12 Homework - Bellingham Public Schools Petition", "Restablecer tareas significativas de kínder al grado 12 - Petición de Bellingham Public Schools")}</title>
<meta name="description" content="${t("Community petition urging Bellingham Public Schools to revise Procedure 2420 and restore meaningful, grade-appropriate homework and accountability standards across K-12.", "Petición comunitaria para que Bellingham Public Schools revise el Procedimiento 2420 y restablezca tareas significativas y responsabilidad académica de kínder al grado 12.")}">
<link rel="preload" as="image" href="/images/hero-school.jpg">
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${turnstileEnabled ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}
</head>
<body>
<nav class="nav">
  <a class="nav-brand" href="${publicUrl("/", locale)}">${t("BPS Homework Petition", "Petición sobre tareas de BPS")}</a>
  <div class="nav-links">
    <a href="#petition">${t("The Petition", "La petición")}</a>
    <a href="#data">${t("The Data", "Los datos")}</a>
    <a href="${publicUrl("/share", locale)}">${t("Share Your Story", "Comparta su experiencia")}</a>
    <a href="#requests">${t("Our Requests", "Solicitudes")}</a>
    <a href="#sign" class="nav-cta">${t("Sign Now", "Firmar")}</a>
    ${languageSwitch(locale, "/")}
  </div>
</nav>

<header class="hero" id="top">
  <div class="hero-inner">
    <p class="hero-kicker">Bellingham Public Schools &middot; ${t("Community Petition", "Petición comunitaria")}</p>
    <h1>${t("Restore Meaningful K-12 Homework and Accountability Standards", "Restablecer tareas significativas y estándares de responsabilidad de kínder al grado 12")}</h1>
    <p class="hero-sub">${t("A petition to the Bellingham Public Schools Board of Directors and Superintendent Dr.&nbsp;Greg Baker to revisit and revise Procedure&nbsp;2420 (Grading and Progress Reports) — restoring grade-appropriate homework on a graduated scale, from nightly shared reading in kindergarten to real coursework in high school.", "Una petición a la Junta Directiva de Bellingham Public Schools y al superintendente Dr.&nbsp;Greg Baker para reconsiderar y revisar el Procedimiento&nbsp;2420 (Calificaciones e informes de progreso), restableciendo tareas adecuadas a cada grado de manera gradual, desde la lectura compartida cada noche en kínder hasta trabajos académicos en la preparatoria.")}</p>
    <div class="hero-actions">
      <a href="#petition" class="btn btn-ghost">${t("Read the Full Petition", "Leer la petición completa")}</a>
      <a href="#sign" class="btn btn-primary">${t("Sign the Petition", "Firmar la petición")}</a>
    </div>
    <div class="signature-counter">
      <span class="counter-number" id="sig-count">&hellip;</span>
      <span class="counter-label">${t("community members have signed", "miembros de la comunidad han firmado")}</span>
    </div>
  </div>
</header>

<div class="layout">
<aside class="left-rail">
<nav class="section-nav" aria-label="${t("Petition sections", "Secciones de la petición")}">
  <p class="section-nav-title">${t("In this petition", "En esta petición")}</p>
  <a href="#petition"><span>01</span>${t("Petition", "Petición")}</a>
  <a href="#background"><span>02</span>${t("Background", "Antecedentes")}</a>
  <a href="#data"><span>03</span>${t("Data", "Datos")}</a>
  <a href="#research"><span>04</span>${t("Research", "Investigación")}</a>
  <a href="#enrollment"><span>05</span>${t("Enrollment", "Matrícula")}</a>
  <a href="#impacts"><span>06</span>${t("Impacts", "Impactos")}</a>
  <a href="#requests"><span>07</span>${t("Requests", "Solicitudes")}</a>
  <a href="#sign"><span>08</span>${t("Sign", "Firmar")}</a>
  <a href="#voices"><span>09</span>${t("Voices", "Voces")}</a>
  <a href="#top" class="section-nav-top">${t("Back to top", "Volver arriba")}</a>
</nav>
<div class="sidebar-card left-related">
  <h3>${t("Related Petitions", "Peticiones relacionadas")}</h3>
  <ul class="related-links">
    <li>
      <a href="https://www.change.org/p/vote-of-no-confidence-in-bellingham-public-schools-superintendent-greg-baker" target="_blank" rel="noopener">
        ${t("Vote of No Confidence in BPS Superintendent Greg Baker", "Voto de censura al superintendente de BPS Greg Baker")}
        <span class="src">change.org</span>
      </a>
    </li>
  </ul>
  <p class="sidebar-note">${t("Community petitions run independently of this site.", "Las peticiones comunitarias se gestionan de forma independiente de este sitio.")}</p>
</div>
</aside>
<main>
<section class="section" id="petition">
  <h2><span class="sec-num">1</span> ${t("Petition Statement &amp; Call to Action", "Declaración de la petición y llamado a la acción")}</h2>
  ${locale === "es" ? spanishSections.petition : `
  <p>We, the undersigned parents, guardians, and community members of Bellingham Public Schools (BPS), respectfully petition the Board of Directors and Superintendent Dr. Greg Baker to revisit and revise Bellingham Public Schools <a href="https://www.bellinghamschools.org/school-board/policies-procedures/policy-details/~board/policies-procedures/post/2420-procedure-grading-and-progress-reports" target="_blank" rel="noopener">Procedure 2420, Grading and Progress Reports</a>. Specifically, we urge the district to restore structured, required homework scaled gradually by grade (from nightly shared reading in kindergarten to substantial coursework in high school) alongside meaningful accountability for student practice, task completion, and timeliness across grades K-12.</p>
  <p>Eliminating graded and required homework, while removing behavioral accountability for effort, completion, and deadlines, places students at risk of long-term academic setbacks. Without regular independent practice and clear expectations for responsibility, students lose vital opportunities to build the study habits, self-discipline, and foundational mastery required for higher education, career readiness, and civic life. Shifting away from rigorous, transparent academic standards also erodes community confidence in our public schools at a critical moment for the district.</p>
  `}
</section>

<section class="section" id="background">
  <h2><span class="sec-num">2</span> ${t("Background: What the Policy Says &amp; Why the District Adopted It", "Antecedentes: qué dice la política y por qué la adoptó el distrito")}</h2>
  ${locale === "es" ? spanishSections.background : `
  <p>Under <a href="https://www.bellinghamschools.org/school-board/policies-procedures/policy-details/~board/policies-procedures/post/2420-procedure-grading-and-progress-reports" target="_blank" rel="noopener">Procedure 2420 (updated October 16, 2025)</a>, Bellingham Public Schools instituted sweeping changes to how student work is evaluated and reported:</p>
  <ul>
    <li><strong>Grades based on summative tasks, not homework and practice:</strong> The procedure directs teachers not to assign points to homework or daily practice. Teachers are instructed to provide only ungraded feedback on practice work, reserving grades strictly for summative tasks such as quizzes, exams, projects, labs, and exit slips.</li>
    <li><strong>The District's Stated Rationale:</strong> The companion <a href="https://www.bellinghamschools.org/school-board/policies-procedures/policy-details/~board/policies-procedures/post/2420-policy-grading-and-progress-reports" target="_blank" rel="noopener">Policy 2420</a> requires grading practices to be "accurate, bias-resistant and motivational." The procedure argues that grading homework and practice is less bias-resistant because of the unknowns in the environment in which students complete their assignments, and that practice reflects only "a glimpse into the acquisition of understanding, not growth or achievement."</li>
    <li><strong>Additional Policy Shifts:</strong> The procedure mandates that "grades will be based on learning, not behavior," excluding late work, task completion, and student effort from academic grades. It also requires opportunities for "multiple retakes and re-dos," discourages extra credit, and instructs educators to avoid averaging student scores over time.</li>
  </ul>
  <h3>Was This Decision Based on a Majority of Parents?</h3>
  <p>Procedure 2420 attributes its development to internal "Teacher content work teams" rather than a district-wide parent vote or a representative majority parent survey. Families across Bellingham were not given an opportunity to vote on whether daily homework and deadline accountability should be eliminated from their children's education.</p>

  <h3>Does the Data Support the Equity Rationale?</h3>
  <p>The policy's core premise is that homework is inequitable because some students lack a supportive environment to complete it. But the district has published <strong>no local evidence</strong> for how many students that actually describes. The available data suggests it is a minority of families, not a majority:</p>
  <ul>
    <li><strong>Nationally, roughly 1 in 6 teens is affected:</strong> Pew Research finds about <strong>17%</strong> of U.S. teens are sometimes or often unable to complete homework for lack of a computer or internet connection, and about <strong>15%</strong> of households with school-age children lack high-speed internet.${src("https://www.pewresearch.org/short-reads/2018/10/26/nearly-one-in-five-teens-cant-always-finish-their-homework-because-of-the-digital-divide/")}</li>
    <li><strong>Locally, a minority population:</strong> About <strong>42%</strong> of Bellingham students qualify as low-income (OSPI, 2025-26), a substantial minority that deserves targeted support, but not a majority of students for whom homework is impossible.${src("https://reportcard.ospi.k12.wa.us/ReportCard/ViewSchoolOrDistrict/100020")}</li>
    <li><strong>The "equitable grading" evidence base is thin:</strong> A 2024 Fordham Institute analysis of the grading-reform framework underlying this policy family found it has "proffered little evidence of greater learning," has supercharged grade inflation, and that "lenient grading leads to less learning", meaning the students the policy claims to protect may be harmed most.${src("https://fordhaminstitute.org/national/research/think-again-does-equitable-grading-benefit-students")}</li>
  </ul>
  <p>In other words, the policy lowers expectations for <em>every</em> student to accommodate a documented minority, rather than supporting that minority directly (supervised study time, homework centers, printed materials, deadline flexibility) while maintaining standards for all.</p>
  <div class="callout">
    <strong>Transparency Action Request:</strong> As part of this petition, we formally request that the district publicly release any parent, student, or teacher survey data collected prior to adopting Procedure 2420 (including complete question wording, sample sizes, and response rates) through formal public comment or pursuant to the Washington Public Records Act (RCW 42.56).
  </div>
  `}
</section>

<section class="section" id="data">
  <h2><span class="sec-num">3</span> ${t("Supporting Data &amp; Community Context", "Datos de respaldo y contexto de la comunidad")}</h2>
  ${locale === "es" ? spanishSections.data : `
  <p>In presenting district trends alongside grading policy changes, we explicitly recognize that <strong>correlation does not prove causation</strong>. Enrollment shifts, attendance patterns, and standardized assessment outcomes are shaped by many overlapping variables, including post-pandemic educational disruption, regional birth rates, local housing affordability, and state funding formulas. However, these verified indicators demonstrate why this is precisely the wrong time to lower academic expectations or remove structured independent practice.</p>

  <div class="table-wrap">
    <table>
      <thead><tr><th>District Metric / Indicator</th><th>Verified Data &amp; Trend</th><th>Primary Source</th></tr></thead>
      <tbody>
        <tr><td><strong>Elementary Enrollment Trend (2018-2028 Projection)</strong></td><td>Projected loss of ~1,000 elementary students across 14 elementary schools (a <strong>20% dip</strong>). On <strong>November 12, 2026</strong>, the school board voted to close Carl Cozier and Columbia elementary schools beginning in the 2027-28 school year, at a projected savings of ~$2.1-2.2 million annually.</td><td><a href="https://www.bellinghamschools.org/about/facilities-plan" target="_blank" rel="noopener">BPS Facilities Plan</a>; <a href="https://www.bellinghamherald.com/latest-news/article318035155.html" target="_blank" rel="noopener">Bellingham Herald, Nov 2026</a></td></tr>
        <tr><td><strong>Total District Enrollment</strong></td><td>Roughly <strong>10,200</strong> students in 2025, down from a peak of <strong>11,497</strong> in 2019.</td><td><a href="https://www.bellinghamherald.com/latest-news/article318035155.html" target="_blank" rel="noopener">Bellingham Herald, Nov 2026</a></td></tr>
        <tr><td><strong>Regular Attendance Rate (Pre-Pandemic Baseline)</strong></td><td><strong>84.2%</strong> of students attended regularly in 2018-19 (fewer than two absences per month).</td><td><a href="https://www.cascadiadaily.com/2025/apr/06/attendance-dropped-after-covid-19-bellingham-schools-got-creative-to-keep-kids-in-class/" target="_blank" rel="noopener">Cascadia Daily News, Apr 2025</a></td></tr>
        <tr><td><strong>Regular Attendance Rate (2022-23)</strong></td><td><strong>65.1%</strong> regular attendance rate.</td><td><a href="https://www.cascadiadaily.com/2025/apr/06/attendance-dropped-after-covid-19-bellingham-schools-got-creative-to-keep-kids-in-class/" target="_blank" rel="noopener">Cascadia Daily News / OSPI</a></td></tr>
        <tr><td><strong>Regular Attendance Rate (2023-24)</strong></td><td><strong>69.9%</strong> regular attendance rate, remaining well below pre-pandemic norms.</td><td><a href="https://www.cascadiadaily.com/2025/apr/06/attendance-dropped-after-covid-19-bellingham-schools-got-creative-to-keep-kids-in-class/" target="_blank" rel="noopener">Cascadia Daily News / OSPI</a></td></tr>
      </tbody>
    </table>
  </div>

  <h3>District-Wide &amp; School-by-School Assessment Results (Spring 2026 Smarter Balanced)</h3>
  <p>All figures below are drawn from OSPI-published results for students in tested grades 3-8, reported as the share of tested students demonstrating "Consistent Grade-Level Knowledge or above" (Levels 3-4).${src("https://www.bloomylearning.com/state-tests/washington/bellingham-school-district", "OSPI data")}</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Level / School</th><th>ELA Proficient</th><th>Math Proficient</th></tr></thead>
      <tbody>
        <tr class="highlight"><td><strong>Bellingham School District (grades 3-8)</strong></td><td><strong>53%</strong></td><td><strong>46%</strong></td></tr>
        <tr class="group"><td colspan="3">Middle Schools (Grades 6-8)</td></tr>
        <tr><td>Kulshan Middle School</td><td>63%</td><td>59%</td></tr>
        <tr><td>Fairhaven Middle School</td><td>61%</td><td>53%</td></tr>
        <tr><td>Whatcom Middle School</td><td>55%</td><td>55%</td></tr>
        <tr><td>Shuksan Middle School</td><td>48%</td><td>31%</td></tr>
        <tr class="group"><td colspan="3">Elementary Schools (Grades 3-5)</td></tr>
        <tr><td>Columbia Elementary</td><td>76%</td><td>60%</td></tr>
        <tr><td>Geneva Elementary</td><td>65%</td><td>47%</td></tr>
        <tr><td>Silver Beach Elementary</td><td>65%</td><td>62%</td></tr>
        <tr><td>Wade King Elementary</td><td>65%</td><td>58%</td></tr>
        <tr><td>Lowell Elementary</td><td>64%</td><td>60%</td></tr>
        <tr><td>Sunnyland Elementary</td><td>58%</td><td>52%</td></tr>
        <tr><td>Parkview Elementary</td><td>54%</td><td>47%</td></tr>
        <tr><td>Northern Heights Elementary</td><td>51%</td><td>39%</td></tr>
        <tr><td>Happy Valley Elementary</td><td>50%</td><td>54%</td></tr>
        <tr><td>Roosevelt Elementary</td><td>41%</td><td>36%</td></tr>
        <tr><td>Carl Cozier Elementary</td><td>40%</td><td>38%</td></tr>
        <tr><td>Birchwood Elementary</td><td>31%</td><td>24%</td></tr>
        <tr><td>Alderwood Elementary</td><td>26%</td><td>19%</td></tr>
        <tr><td>Cordata Elementary</td><td>25%</td><td>16%</td></tr>
      </tbody>
    </table>
  </div>
  <p class="note"><em>Grade-level weak spots:</em> Bellingham's largest gaps against the state are in elementary math: Grade 4 math at <strong>44%</strong> (state 50%), Grade 5 math at <strong>39%</strong> (state 43%), and Grade 3 math at <strong>49%</strong> (state 53%). Grade 10 (high school) results are published separately on the <a href="https://reportcard.ospi.k12.wa.us/ReportCard/ViewSchoolOrDistrict/100020" target="_blank" rel="noopener">OSPI Report Card</a>. OSPI distinguishes Level 3+ ("Consistent Grade-Level Knowledge / Proficient") from Level 2+ ("Foundational Grade-Level Knowledge"); figures here use the proficiency bar.</p>

  <h3>Regional &amp; State Benchmarks (Spring 2026, Grades 3-8)</h3>
  <p>A comparison of Bellingham's 2025-26 results against Washington State averages, top-performing districts, and neighboring Whatcom County districts provides important context:${src("https://www.bloomylearning.com/state-tests/washington", "OSPI data")}</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>District / Benchmark</th><th>ELA Proficient</th><th>Math Proficient</th></tr></thead>
      <tbody>
        <tr><td><strong>Mercer Island School District</strong></td><td>85%</td><td>81%</td></tr>
        <tr><td><strong>Lake Washington School District</strong></td><td>79%</td><td>76%</td></tr>
        <tr><td><strong>Bellevue School District</strong></td><td>71%</td><td>70%</td></tr>
        <tr class="highlight"><td><strong>Bellingham School District</strong></td><td><strong>53%</strong></td><td><strong>46%</strong></td></tr>
        <tr><td><strong>Washington State Average</strong></td><td>51%</td><td>44%</td></tr>
        <tr><td><strong>Meridian School District</strong></td><td>47%</td><td>42%</td></tr>
        <tr><td><strong>Ferndale School District</strong></td><td>40%</td><td>35%</td></tr>
      </tbody>
    </table>
  </div>

  <div class="callout">
    <p><strong>Important Context &amp; Timing Caveats:</strong></p>
    <ul>
      <li><strong>Higher Starting Baseline:</strong> Bellingham currently scores above both the Washington State average and neighboring Whatcom County peers such as Meridian and Ferndale. However, maintaining a higher baseline should not be mistaken for optimal performance, particularly when fewer than half of tested students are proficient in math (<strong>46%</strong>), and when several elementary schools sit far below state averages.</li>
      <li><strong>Policy Implementation Timing:</strong> Because Procedure 2420 was published on October 16, 2025, the Spring 2026 Smarter Balanced assessments occurred only about six months into implementation. Meaningful academic impacts from removing required, graded homework typically require <strong>2 to 3+ testing cycles</strong> to appear clearly in standardized assessment trends.</li>
      <li><strong>How to Track Going Forward:</strong> The most meaningful benchmark for evaluating Procedure 2420 will be <strong>year-over-year change</strong>, monitoring whether Bellingham's Math and ELA proficiency gains lag behind the state average and peer districts in the 2026-27 and 2027-28 testing cycles.</li>
    </ul>
  </div>
  `}
</section>

<section class="section" id="research">
  <h2><span class="sec-num">4</span> ${t("What the Research Says About Homework &amp; Achievement", "Qué dice la investigación sobre las tareas y el rendimiento")}</h2>
  ${locale === "es" ? spanishSections.research : `
  <p>The district's rationale for de-coupling homework from grades rests on equity concerns. But decades of peer-reviewed research point the other direction: structured practice is one of the most reliable levers schools have for improving achievement, especially in math and especially for students who lack academic support at home.</p>
  <ul>
    <li><strong>Meta-analysis of ~60 studies (Cooper, Robinson &amp; Patall, 2006, <em>Review of Educational Research</em>):</strong> Found "generally consistent evidence for a positive influence of homework on achievement." Practice assignments improved scores on class tests at <em>all</em> grade levels, with effects strongest in grades 7-12. In 35 correlational studies, about 77% showed a positive homework-achievement link.${src("https://journals.sagepub.com/doi/10.3102/00346543076001001")}</li>
    <li><strong>Eren &amp; Henderson (2011, <em>Education Finance and Policy</em>):</strong> Using nationally representative data and causal methods, found that homework assigned by teachers, particularly math homework, significantly raises standardized test scores.${src("https://doi.org/10.1162/EDFP_a_00033")}</li>
    <li><strong>Hattie, <em>Visible Learning</em> synthesis:</strong> Estimates the effect size of homework at roughly 0.29 overall and about 0.64 in secondary school, placing structured practice among the more impactful common instructional strategies for older students.${src("https://www.visiblelearningmetax.com/influences/view/homework")}</li>
    <li><strong>Trautwein (2007, <em>Contemporary Educational Psychology</em>):</strong> Homework completion and effort are reliably associated with better grades and test performance, independent of prior ability.${src("https://doi.org/10.1016/j.cedpsych.2006.09.004")}</li>
  </ul>
  <p>This research also supports <em>age-appropriate design</em>: the direct achievement effect is weakest in the earliest grades, which is why this petition asks for daily reading and foundational math practice in elementary school, not heavy written workloads, paired with structured skill practice and deadline expectations in middle and high school.</p>

  <h3>How Much Homework Is Appropriate? A Graduated Scale</h3>
  <p>This petition does not ask for worksheets in kindergarten. Both the National Education Association and the National PTA endorse the research-backed <strong>"10-minute rule"</strong>: roughly 10 minutes of homework per night per grade level, beginning in 1st grade.${src("https://www.nea.org/nea-today/all-news-articles/if-elementary-schools-say-no-homework-what-takes-its-place")} Cooper's research independently supports the same dosing curve: effects on achievement are negligible before about 2nd grade, grow through middle school (where benefit plateaus around 60-90 minutes nightly), and are strongest in high school up to about two hours, beyond which returns diminish.${src("https://www.apa.org/monitor/2016/03/homework")}</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Grade Band</th><th>Research-Aligned Nightly Expectation</th></tr></thead>
      <tbody>
        <tr><td><strong>Kindergarten</strong></td><td>No written homework. Nightly shared reading / read-aloud time with a caregiver (~15 minutes), plus optional playful counting and letter practice.</td></tr>
        <tr><td><strong>Grades 1-2</strong></td><td>~10-20 minutes: nightly reading plus brief, playful foundational practice (phonics, math facts).</td></tr>
        <tr><td><strong>Grades 3-5</strong></td><td>~30-50 minutes: independent reading, spelling/vocabulary, and cumulative math practice; light deadline expectations introduced.</td></tr>
        <tr><td><strong>Grades 6-8</strong></td><td>~60-90 minutes: structured skill practice across subjects with clear due dates and modest completion weight.</td></tr>
        <tr><td><strong>Grades 9-12</strong></td><td>Up to ~2 hours (course-dependent): sustained independent work, papers, and problem sets with real deadline accountability.</td></tr>
      </tbody>
    </table>
  </div>
  <p class="note">This scale is deliberately conservative. It sits below what many families already provide through tutors, private schools, and enrichment programs, and well below the unstructured screen time the average American child logs each evening.</p>
  <p class="note"><em>Honesty note:</em> This research establishes that homework supports achievement; it does not by itself prove Procedure 2420 caused any specific local outcome. That is why the Requests below focus on restoring practice and tracking results over multiple testing cycles.</p>
  `}
</section>

<section class="section" id="enrollment">
  <h2><span class="sec-num">5</span> ${t("Enrollment Decline &amp; the Rise of Alternatives in Whatcom County", "Descenso de matrícula y crecimiento de alternativas en Whatcom")}</h2>
  ${locale === "es" ? spanishSections.enrollment : `
  <p>Whatcom and Skagit public schools enrolled roughly 4,000 fewer K-12 students in 2025 than in 2019. According to local reporting, much of that decline likely reflects lower birth rates now reaching kindergarten classrooms — not families leaving. Still, a measurable share is explained by growth in alternatives: private school enrollment is up about 25% countywide and homeschooling remains above pre-pandemic levels.</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Indicator</th><th>Change (2019 → 2025)</th><th>Source</th></tr></thead>
      <tbody>
        <tr><td><strong>Whatcom County public K-12 enrollment</strong></td><td>27,411 → ~25,380 students (<strong>−7.4%</strong>); Whatcom + Skagit counties combined lost ~4,000 K-12 students</td><td><a href="https://www.cascadiadaily.com/2026/dec/16/fewer-kids-are-going-to-public-school-private-homeschool-play-a-small-part/" target="_blank" rel="noopener">Cascadia Daily News, Dec 2026</a></td></tr>
        <tr><td><strong>Whatcom County private school enrollment</strong></td><td>+<strong>~600 students (~25% increase)</strong>, to just under 3,000</td><td><a href="https://www.cascadiadaily.com/2026/dec/16/fewer-kids-are-going-to-public-school-private-homeschool-play-a-small-part/" target="_blank" rel="noopener">Cascadia Daily News, Dec 2026</a> (WA State Board of Education data)</td></tr>
        <tr><td><strong>Local private school growth</strong></td><td>Bellingham Christian: 265 → 371 &nbsp;·&nbsp; Assumption Catholic: 162 → 222 &nbsp;·&nbsp; Franklin Academy: 169 → 364</td><td><a href="https://www.cascadiadaily.com/2026/dec/16/fewer-kids-are-going-to-public-school-private-homeschool-play-a-small-part/" target="_blank" rel="noopener">Cascadia Daily News, Dec 2026</a></td></tr>
        <tr><td><strong>Whatcom County homeschooling</strong></td><td>~200 more registered homeschoolers than pre-pandemic; 1,025 registered countywide in 2023-24, including 208 within Bellingham district boundaries</td><td><a href="https://www.cascadiadaily.com/2024/nov/16/for-whatcom-families-who-homeschool-theres-no-one-size-fits-all-approach/" target="_blank" rel="noopener">Cascadia Daily News, Nov 2024</a> / OSPI</td></tr>
        <tr><td><strong>Washington statewide trends</strong></td><td>Private enrollment +26% and homeschooling +43% since the pandemic, among the largest increases in the nation</td><td><a href="https://m.kuow.org/stories/new-data-more-wa-students-are-enrolling-in-private-school-even-after-the-pandemic" target="_blank" rel="noopener">AP / Big Local News / Stanford (via KUOW)</a></td></tr>
      </tbody>
    </table>
  </div>
  <p class="note">For accuracy: of the ~2,000-student Whatcom County decline, private school and homeschool growth together account for roughly 800 students at most (private school reporting is incomplete). The remainder is largely demographic. Enrollment decline alone does not demonstrate dissatisfaction with Procedure 2420 — but every departing student reduces district funding, and growing alternatives signal that some families are actively seeking different academic expectations.</p>
  <p>Some families who make the switch discover the expectation gap only at the admissions door: private school entrance exams (such as the ISEE used by independent schools for elementary admission) routinely test skills (fluent arithmetic, multi-step word problems, sustained reading comprehension) at a level beyond what local students are held accountable for under current grading practices.</p>
  <div class="callout">
    <p><strong>Why this matters:</strong> Families leave public schools for many reasons — demographics, housing costs, religion, and academic preferences among them. Regardless of cause, each student who leaves represents lost enrollment funding. The district's own demographer has noted that private enrollment in Bellingham "is higher than it was prior to the start of the pandemic." Restoring visible academic rigor and accountability is one of the most direct ways the district can rebuild family confidence and compete for enrollment.</p>
  </div>
  `}
</section>

<section class="section" id="impacts">
  <h2><span class="sec-num">6</span> ${t("Broader Impacts of Eliminating Required Homework", "Impactos más amplios de eliminar las tareas obligatorias")}</h2>
  ${locale === "es" ? spanishSections.impacts : `
  <p>Removing structured homework and formative accountability affects students across every grade level in four critical ways:</p>
  <div class="impact-grid">
    <div class="impact-card">
      <h4>Skill Retention &amp; Mathematics Fluency</h4>
      <p>Cumulative disciplines such as mathematics, world languages, and expository writing depend on spaced repetition and independent problem-solving. Fewer than half of tested students meeting state math proficiency benchmarks underscores the need for consistent skill reinforcement beyond limited classroom minutes.</p>
    </div>
    <div class="impact-card">
      <h4>Executive Functioning &amp; Post-Secondary Readiness</h4>
      <p>In every profession and every college course, work product matters: deliverables are judged, deadlines count, and effort factors into outcomes. Homework is a student's earliest model of that reality. Eliminating deadlines, late-work consequences, and practice expectations leaves students unprepared for AP and IB coursework, college classes, skilled trades, and modern workplaces, none of which offer unlimited retakes.</p>
    </div>
    <div class="impact-card">
      <h4>Equity Backfire</h4>
      <p>Rather than narrowing opportunity gaps, eliminating structured homework and grading risks widening them. Families with financial resources can hire tutors and provide structured enrichment, whereas students who rely on public schools for academic structure lose guided practice and feedback.</p>
    </div>
    <div class="impact-card">
      <h4>Parent Visibility &amp; Early Intervention</h4>
      <p>Regular, meaningful homework provides parents and guardians with a clear, timely window into what their child is learning and whether they are struggling, allowing families to intervene early, well before a high-stakes summative exam occurs.</p>
    </div>
  </div>
  `}
</section>

<section class="section" id="requests">
  <h2><span class="sec-num">7</span> ${t("Our Specific Requests to the Board", "Nuestras solicitudes específicas a la Junta")}</h2>
  ${locale === "es" ? spanishSections.requests : `
  <p>We respectfully urge the Bellingham Public Schools Board of Directors to take the following four actions:</p>
  <ol class="requests">
    <li><strong>Revise Procedure 2420:</strong> Amend the procedure to restore clear homework guidelines on a graduated scale: nightly shared reading (no written homework) in kindergarten, roughly 10 minutes per night per grade level through elementary school (per the NEA/PTA-endorsed "10-minute rule"), and structured skill practice with clear deadline expectations in middle and high school.</li>
    <li><strong>Restore Accountability for Practice &amp; Timeliness:</strong> Permit educators to assign modest, clearly capped grade weight to the completion and timely submission of formative homework and practice alongside summative assessments.</li>
    <li><strong>Publish Transparency Data:</strong> Publicly release any parent, student, or staff survey results used to justify Procedure 2420, together with longitudinal district Math and ELA assessment trends prior to and following policy implementation.</li>
    <li><strong>Convene a Balanced Parent-Teacher Task Force:</strong> Establish a representative task force comprising parents, guardians, and educators across elementary, middle, and high schools to recommend practical, transparent homework and grading guidelines ahead of the upcoming school year.</li>
  </ol>
  `}
</section>

<div id="sign-modal" class="modal-overlay" hidden>
  <div class="modal modal-sign" role="dialog" aria-modal="true" aria-labelledby="sign-modal-title">
    <button type="button" class="modal-close" id="sign-modal-close" aria-label="${t("Close", "Cerrar")}">&times;</button>
  <h2 id="sign-modal-title">${t("Sign the Petition", "Firmar la petición")}</h2>
  <p>${t("To maximize participation across the community, signatures for this petition are collected electronically. Your typed name, combined with your consent below, serves as your legally binding electronic signature under the federal ESIGN Act and Washington's Uniform Electronic Transactions Act (RCW 1.80).", "Para facilitar la participación de toda la comunidad, las firmas de esta petición se recogen electrónicamente. Su nombre escrito, junto con el consentimiento que otorgue a continuación, constituye su firma electrónica legalmente vinculante conforme a la ley federal ESIGN y la Ley Uniforme de Transacciones Electrónicas de Washington (RCW 1.80).")}</p>

  <form id="sign-form" class="sign-form" novalidate>
    <div class="form-row">
      <div class="field">
        <label for="name">${t("Full Legal Name", "Nombre legal completo")} <span class="req">*</span></label>
        <input type="text" id="name" name="name" required autocomplete="name" maxlength="120" placeholder="${t("Your full legal name", "Su nombre legal completo")}">
        <p class="hint">${t("Your typed name will be recorded as your electronic signature:", "Su nombre escrito se registrará como su firma electrónica:")} <code>/s/ ${t("Your Name", "Su nombre")}</code></p>
      </div>
      <div class="field">
        <label for="email">${t("Email Address", "Correo electrónico")} <span class="req">*</span></label>
        <input type="email" id="email" name="email" required autocomplete="email" maxlength="200" placeholder="${t("you@example.com", "usted@example.com")}">
        <p class="hint">${t("Required for verification; kept confidential and never published.", "Obligatorio para la verificación; se mantiene confidencial y nunca se publica.")}</p>
      </div>
    </div>
    <div class="form-row">
      <div class="field">
        <label for="relationship">${t("Relationship to District", "Relación con el distrito")} <span class="req">*</span></label>
        <select id="relationship" name="relationship" required>
          <option value="">${t("Select one…", "Seleccione una opción…")}</option>
          ${["Parent/Guardian", "Educator", "Student", "Community Member"].map((value) => `<option value="${value}">${displayRelationship(value, locale)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="zip">${t("ZIP Code", "Código postal")}</label>
        <input type="text" id="zip" name="zip" inputmode="numeric" maxlength="10" placeholder="98225">
        <p class="hint">${t("Optional; helps confirm local residency.", "Opcional; ayuda a confirmar la residencia local.")}</p>
      </div>
    </div>
    <div class="field">
      <span class="field-label">${t("School(s) Attended", "Escuela(s) a las que asiste")}</span>
      ${checkboxGrid("schools", BPS_SCHOOLS.map((s) => ({ value: s, label: s === "Other / Not a BPS school" ? t(s, "Otra / No es una escuela de BPS") : s })), true, t("Schools", "Escuelas"))}
      <p class="hint">${t("Select all that apply (optional).", "Seleccione todas las opciones que correspondan (opcional).")}</p>
    </div>
    <div class="field">
      <span class="field-label">${t("Grade Level(s)", "Grado(s)")}</span>
      ${checkboxGrid("grades", GRADE_LEVELS.map((g) => ({ value: g, label: g === "K" ? t("Kindergarten", "Kínder") : `${t("Grade", "Grado")} ${g}` })), false, t("Grades", "Grados"))}
      <p class="hint">${t("Select all that apply (optional).", "Seleccione todas las opciones que correspondan (opcional).")}</p>
    </div>
    <div class="field">
      <label for="comment">${t("Optional Comment", "Comentario opcional")}</label>
      <textarea id="comment" name="comment" rows="3" maxlength="1000" placeholder="${t("Brief note on why this issue matters to your family (kept private)", "Explique brevemente por qué este tema importa a su familia (se mantiene privado)")}"></textarea>
    </div>

    <div class="consent-box">
      <label class="checkbox">
        <input type="checkbox" id="consent_petition" name="consent_petition" required>
        <span>${t("By checking this box and submitting this form, I affirm my support for restoring meaningful K-12 homework, structured academic practice, and student accountability standards in Bellingham Public Schools.", "Al marcar esta casilla y enviar este formulario, afirmo mi apoyo al restablecimiento de tareas significativas, práctica académica estructurada y estándares de responsabilidad estudiantil de kínder al grado 12 en Bellingham Public Schools.")} <span class="req">*</span></span>
      </label>
      <label class="checkbox">
        <input type="checkbox" id="consent_esign" name="consent_esign" required>
        <span>${t("I consent to sign this petition electronically and intend for my typed name above to serve as my legally binding electronic signature, pursuant to the federal ESIGN Act and RCW 1.80 (Washington UETA).", "Consiento en firmar esta petición electrónicamente y tengo la intención de que mi nombre escrito arriba constituya mi firma electrónica legalmente vinculante, conforme a la ley federal ESIGN y RCW 1.80 (UETA de Washington).")} <span class="req">*</span></span>
      </label>
    </div>

    <div class="hp" aria-hidden="true">
      <label>${t("Leave this field blank", "Deje este campo vacío")}<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    </div>

    ${turnstileEnabled ? `<div class="cf-turnstile" data-sitekey="${esc(turnstileSiteKey)}" data-language="${locale}"></div>` : ''}

    <button type="submit" class="btn btn-primary btn-large" id="submit-btn">${t("Sign the Petition", "Firmar la petición")}</button>
    <p id="form-msg" class="form-msg" role="status" aria-live="polite"></p>
  </form>

  <div id="sign-success" class="sign-success" hidden>
    <h3>${t("Thank you for signing!", "¡Gracias por firmar!")}</h3>
    <p>${t("Your signature has been recorded as", "Su firma se ha registrado como")} <code id="sig-as"></code>.</p>
    <p id="sign-confirm-msg">${t("Please check your email and click the confirmation link — your signature is only counted once confirmed.", "Revise su correo electrónico y haga clic en el enlace de confirmación — su firma solo se cuenta una vez confirmada.")}</p>
    <div class="signature-counter inline">
      <span class="counter-number" id="sig-count-2">&hellip;</span>
      <span class="counter-label">${t("total signatures", "firmas en total")}</span>
    </div>
    <p style="margin-top:1.2rem"><button type="button" class="btn btn-primary" id="sign-success-close">${t("Close", "Cerrar")}</button></p>
  </div>
  </div>
</div>

<section class="section" id="voices">
  <h2><span class="sec-num">9</span> ${t("Community Voices", "Voces de la comunidad")}</h2>
  <p>${t("Comments and stories from Bellingham parents, educators, and students. Submissions are reviewed by petition organizers before publication; you may post your name or remain anonymous.", "Comentarios y experiencias de familias, educadores y estudiantes de Bellingham. Los organizadores revisan las contribuciones antes de publicarlas; puede publicar su nombre o permanecer en el anonimato. Las experiencias se muestran en su idioma original.")}</p>
  ${renderTestimonials(testimonials, locale, "voices-grid")}
  <p style="margin-top:1.2rem"><a class="btn btn-primary" href="${publicUrl("/share", locale)}">${t("Share Your Story", "Comparta su experiencia")}</a></p>
</section>
</main>
<aside class="sidebar">
  ${renderNews(news, locale)}
</aside>
</div>

<div class="share-rail" role="group" aria-label="${t("Share this petition", "Compartir esta petición")}">
  <a id="share-fb" target="_blank" rel="noopener" title="${t('Share on Facebook', 'Compartir en Facebook')}" aria-label="${t('Share on Facebook', 'Compartir en Facebook')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.9V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V11H8v3h2.8v8h2.7z"/></svg></a>
  <a id="share-x" target="_blank" rel="noopener" title="${t('Share on X', 'Compartir en X')}" aria-label="${t('Share on X', 'Compartir en X')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3zm-1.1 16.1h1.7L7.5 4.8H5.7l11.1 14.3z"/></svg></a>
  <button type="button" id="share-email" title="${t('Share by email', 'Compartir por correo electrónico')}" aria-label="${t('Share by email', 'Compartir por correo electrónico')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm8 7.4L5.1 7h13.8L12 12.4zM5 8.3V17h14V8.3l-7 5.7-7-5.7z"/></svg></button>
  ${isMobile ? `<a id="share-sms" title="${t('Share by text message', 'Compartir por mensaje de texto')}" aria-label="${t('Share by text message', 'Compartir por mensaje de texto')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a1 1 0 011 1v13a1 1 0 01-1 1H8l-5 4V4a1 1 0 011-1zm3 7v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z"/></svg></a>` : ""}
  <button type="button" id="share-copy" class="share-copy" title="${t("Copy petition link", "Copiar enlace de la petición")}" aria-label="${t("Copy petition link", "Copiar enlace de la petición")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h11a1 1 0 011 1v13h-2V5H8V3zM5 7h11a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V8a1 1 0 011-1zm1 2v11h9V9H6z"/></svg></button>
</div>

<div id="email-modal" class="modal-overlay" hidden>
  <div class="modal" role="dialog" aria-modal="true" aria-labelledby="email-modal-title">
    <button type="button" class="modal-close" id="email-modal-close" aria-label="${t("Close", "Cerrar")}">&times;</button>
    <h3 id="email-modal-title">${t("Share this petition by email", "Compartir esta petición por correo electrónico")}</h3>
    <form id="email-share-form" novalidate>
      <div class="field">
        <label for="share-emails">${t("Recipient email address(es)", "Correo(s) electrónico(s) de destino")} <span class="req">*</span></label>
        <input type="text" id="share-emails" name="emails" required placeholder="${t("friend@example.com, other@example.com", "amigo@example.com, otro@example.com")}">
        <p class="hint">${t("Separate multiple addresses with commas (up to 10).", "Separe varias direcciones con comas (hasta 10).")}</p>
      </div>
      <div class="hp" aria-hidden="true">
        <label>${t("Leave this field blank", "Deje este campo vacío")}<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      ${turnstileEnabled ? `<div class="cf-turnstile" data-sitekey="${esc(turnstileSiteKey)}" data-language="${locale}"></div>` : ''}
      <button type="submit" class="btn btn-primary" id="email-share-btn">${t("Send Email", "Enviar correo")}</button>
      <p id="email-share-msg" class="form-msg" role="status" aria-live="polite"></p>
    </form>
  </div>
</div>

<a href="#top" class="back-to-top" aria-label="${t("Back to top", "Volver arriba")}">&uarr;</a>

<footer class="footer">
  <p>${t("This is an independent community petition. It is not affiliated with, endorsed by, or produced by Bellingham Public Schools.", "Esta es una petición comunitaria independiente. No está afiliada a Bellingham Public Schools ni cuenta con su respaldo ni ha sido elaborada por dicha institución.")}</p>
  <p>${t("Signature records (name, email, timestamp, and consent record) are retained securely and provided to the Bellingham Public Schools Board of Directors upon petition submission. Email addresses are never published. Testimonials are reviewed by the petition organizers before publication; anonymous submissions are never publicly attributed.", "Los registros de firmas (nombre, correo electrónico, fecha y hora, y registro del consentimiento) se conservan de forma segura y se entregan a la Junta Directiva de Bellingham Public Schools al presentar la petición. Los correos electrónicos nunca se publican. Los organizadores revisan los testimonios antes de publicarlos; las contribuciones anónimas nunca se atribuyen públicamente a sus autores.")}</p>
  <p class="legal">${t("Electronic signatures on this petition are collected under the federal ESIGN Act and Washington's Uniform Electronic Transactions Act (RCW 1.80). Acceptance of electronic signatures for school board petitions remains subject to district policy.", "Las firmas electrónicas de esta petición se recogen conforme a la ley federal ESIGN y la Ley Uniforme de Transacciones Electrónicas de Washington (RCW 1.80). La aceptación de firmas electrónicas para peticiones a la junta escolar sigue sujeta a la política del distrito.")}</p>
  <p class="legal">${t("Data and statistics on this page are compiled from the cited public sources, are believed accurate as of the dates shown, and are provided for informational purposes only without warranty of any kind. Nothing on this site constitutes legal advice. References to Bellingham Public Schools, its policies, and its personnel are nominative and made for the purpose of public commentary and petitioning under the First Amendment and Article I, Section 5 of the Washington Constitution.", "Los datos y estadísticas de esta página se recopilan de las fuentes públicas citadas, se consideran exactos en las fechas indicadas y se proporcionan únicamente con fines informativos, sin garantía de ningún tipo. Nada en este sitio constituye asesoramiento legal. Las referencias a Bellingham Public Schools, sus políticas y su personal son nominativas y se realizan con fines de comentario público y petición conforme a la Primera Enmienda y al artículo I, sección 5 de la Constitución de Washington.")}</p>
  <p class="legal">${t("Hero photo by", "Fotografía principal de")} <a href="https://unsplash.com/@cdc" target="_blank" rel="noopener" style="color:#b8c6d9;">CDC</a> ${t("on Unsplash.", "en Unsplash.")}</p>
</footer>

<script>
(function () {
  ${clientSetup(locale)}
  // Share links — built from the current URL so they work on any domain/subdomain.
  var pageUrl = location.href.split('#')[0];
  var shareText = ${js(t("Restore meaningful homework and accountability in Bellingham Public Schools — sign the petition:", "Restablezcamos tareas significativas y responsabilidad académica en Bellingham Public Schools. Firme la petición:"))};
  var enc = encodeURIComponent;
  var fb = document.getElementById('share-fb');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + enc(pageUrl);
  var x = document.getElementById('share-x');
  if (x) x.href = 'https://twitter.com/intent/tweet?url=' + enc(pageUrl) + '&text=' + enc(shareText);
  // Shared modal helpers — any .modal-overlay closes on overlay click / Escape.
  function openModal(m) {
    m.hidden = false;
    var input = m.querySelector('input:not([type=hidden]):not([name=website]), select, textarea');
    if (input) input.focus();
  }
  function closeModal(m) { m.hidden = true; }
  document.querySelectorAll('.modal-overlay').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
    var x = m.querySelector('.modal-close');
    if (x) x.addEventListener('click', function () { closeModal(m); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-overlay').forEach(function (m) { if (!m.hidden) closeModal(m); });
  });

  // Sign modal — every link to #sign opens it; /#sign deep links auto-open.
  var signModal = document.getElementById('sign-modal');
  function openSignModal() { openModal(signModal); }
  document.querySelectorAll('a[href="#sign"]').forEach(function (link) {
    link.addEventListener('click', function (e) { e.preventDefault(); openSignModal(); });
  });
  if (location.hash === '#sign') openSignModal();
  var sigClose = document.getElementById('sign-success-close');
  if (sigClose) sigClose.addEventListener('click', function () { closeModal(signModal); });

  // Email share modal — sends the petition link via the site's email service.
  var emailModal = document.getElementById('email-modal');
  var emailForm = document.getElementById('email-share-form');
  var emailMsg = document.getElementById('email-share-msg');
  var emailBtn = document.getElementById('email-share-btn');
  var emBtn = document.getElementById('share-email');
  if (emBtn) emBtn.addEventListener('click', function () { openModal(emailModal); });
  function closeEmailModal() { closeModal(emailModal); }
  emailForm.addEventListener('submit', function (e) {
    e.preventDefault();
    emailMsg.textContent = '';
    if (!emailForm.checkValidity()) { emailForm.reportValidity(); return; }
    emailBtn.disabled = true;
    emailBtn.textContent = ${js(t("Sending…", "Enviando…"))};
    var data = {};
    new FormData(emailForm).forEach(function (v, k) { data[k] = v; });
    fetch('/api/share-email?lang=' + locale, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (res.ok) {
        emailForm.reset();
        emailMsg.textContent = ${js(t("Email sent! Thanks for sharing the petition.", "¡Correo enviado! Gracias por compartir la petición."))};
        emailMsg.className = 'form-msg success';
        setTimeout(closeEmailModal, 1800);
      } else {
        emailMsg.textContent = res.d.error || ${js(t("Something went wrong. Please try again.", "Algo salió mal. Inténtelo de nuevo."))};
        emailMsg.className = 'form-msg error';
      }
    }).catch(function () {
      emailMsg.textContent = ${js(t("Network error. Please try again.", "Error de conexión. Inténtelo de nuevo."))};
      emailMsg.className = 'form-msg error';
    }).finally(function () {
      emailBtn.disabled = false;
      emailBtn.textContent = ${js(t("Send Email", "Enviar correo"))};
      if (typeof turnstile !== 'undefined') turnstile.reset(emailForm);
    });
  });
  var sms = document.getElementById('share-sms');
  if (sms) sms.href = 'sms:?&body=' + enc(shareText + ' ' + pageUrl);
  var copyBtn = document.getElementById('share-copy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    function done() {
      copyBtn.classList.add('copied');
      copyBtn.title = ${js(t("Link copied!", "¡Enlace copiado!"))};
      copyBtn.setAttribute('aria-label', ${js(t("Link copied!", "¡Enlace copiado!"))});
      setTimeout(function () {
        copyBtn.classList.remove('copied');
        copyBtn.title = ${js(t("Copy petition link", "Copiar enlace de la petición"))};
        copyBtn.setAttribute('aria-label', ${js(t("Copy petition link", "Copiar enlace de la petición"))});
      }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pageUrl).then(done, done);
    } else {
      var t = document.createElement('textarea');
      t.value = pageUrl; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done();
    }
  });

  var topLink = document.querySelector('.back-to-top');
  function updateTopLink() {
    topLink.classList.toggle('is-visible', window.scrollY > 500);
  }
  updateTopLink();
  window.addEventListener('scroll', updateTopLink, { passive: true });

  var navLinks = document.querySelectorAll('.section-nav a[href^="#"]');
  var sections = document.querySelectorAll('main .section[id]');
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    var setActive = function (id) {
      navLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    };
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (section) { observer.observe(section); });
  }

  var countEl = document.getElementById('sig-count');
  function refreshCount() {
    fetch('/api/count').then(function (r) { return r.json(); }).then(function (d) {
      if (typeof d.count === 'number') {
        countEl.textContent = d.count.toLocaleString(locale === 'es' ? 'es-US' : 'en-US');
        var c2 = document.getElementById('sig-count-2');
        if (c2) c2.textContent = d.count.toLocaleString(locale === 'es' ? 'es-US' : 'en-US');
      }
    }).catch(function () {});
  }
  refreshCount();

  var form = document.getElementById('sign-form');
  var msg = document.getElementById('form-msg');
  var btn = document.getElementById('submit-btn');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    if (!form.checkValidity()) { form.reportValidity(); return; }
    btn.disabled = true;
    btn.textContent = ${js(t("Signing…", "Firmando…"))};
    var data = {};
    new FormData(form).forEach(function (v, k) {
      if (data[k] === undefined) data[k] = v;
      else if (Array.isArray(data[k])) data[k].push(v);
      else data[k] = [data[k], v];
    });
    fetch('/api/sign?lang=' + locale, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (res.ok) {
        form.hidden = true;
        var s = document.getElementById('sign-success');
        s.hidden = false;
        document.getElementById('sig-as').textContent = res.d.signature;
        if (res.d.resend && res.d.message) {
          document.getElementById('sign-confirm-msg').textContent = res.d.message;
        }
        refreshCount();
        s.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        msg.textContent = res.d.error || ${js(t("Something went wrong. Please try again.", "Algo salió mal. Inténtelo de nuevo."))};
        msg.className = 'form-msg error';
      }
    }).catch(function () {
      msg.textContent = ${js(t("Network error. Please try again.", "Error de conexión. Inténtelo de nuevo."))};
      msg.className = 'form-msg error';
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = ${js(t("Sign the Petition", "Firmar la petición"))};
    });
  });
})();
</script>
</body>
</html>`;
}

export function renderSharePage(turnstileEnabled: boolean, turnstileSiteKey: string, locale: Locale = "en"): string {
  const t = (en: string, es: string) => translate(locale, en, es);
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t("Share Your Story - Bellingham Public Schools Petition", "Comparta su experiencia - Petición de Bellingham Public Schools")}</title>
<meta name="description" content="${t("Share how homework and grading changes in Bellingham Public Schools have affected your family. Submissions are reviewed before publication.", "Comparta cómo los cambios en tareas y calificaciones de Bellingham Public Schools han afectado a su familia. Las contribuciones se revisan antes de publicarse.")}">
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
${turnstileEnabled ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}
</head>
<body>
<nav class="nav">
  <a class="nav-brand" href="${publicUrl("/", locale)}">${t("BPS Homework Petition", "Petición sobre tareas de BPS")}</a>
  <div class="nav-links">
    <a href="${publicUrl("/#petition", locale)}">${t("The Petition", "La petición")}</a>
    <a href="${publicUrl("/#data", locale)}">${t("The Data", "Los datos")}</a>
    <a href="${publicUrl("/#sign", locale)}" class="nav-cta">${t("Sign Now", "Firmar")}</a>
    ${languageSwitch(locale, "/share")}
  </div>
</nav>

<main>
<section class="section">
  <h2>${t("Share Your Story", "Comparta su experiencia")}</h2>
  <p>${t("Real experiences from Bellingham families, educators, and students help show the Board why meaningful homework and accountability matter. Submissions are reviewed before publication; you may share your name or remain anonymous.", "Las experiencias reales de familias, educadores y estudiantes de Bellingham ayudan a mostrar a la Junta por qué importan las tareas significativas y la responsabilidad académica. Las contribuciones se revisan antes de publicarse; puede compartir su nombre o permanecer en el anonimato.")}</p>

  <form id="tst-form" class="sign-form" novalidate>
    <div class="form-row">
      <div class="field">
        <label for="tname">${t("Your Name", "Su nombre")} <span class="req">*</span></label>
        <input type="text" id="tname" name="tname" required maxlength="120" placeholder="${t("Your name", "Su nombre")}">
      </div>
      <div class="field">
        <label for="trelationship">${t("Relationship to District", "Relación con el distrito")}</label>
        <select id="trelationship" name="trelationship">
          <option value="">${t("Select one (optional)…", "Seleccione una opción (opcional)…")}</option>
          ${["Parent/Guardian", "Educator", "Student", "Community Member"].map((value) => `<option value="${value}">${displayRelationship(value, locale)}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="field">
      <label class="checkbox">
        <input type="checkbox" id="tanonymous" name="tanonymous">
        <span><strong>${t("Publish anonymously", "Publicar de forma anónima")}</strong>${t('; your testimonial will be shown under "Anonymous" instead of your name.', '; su testimonio aparecerá como "Anónimo/a" en lugar de su nombre.')}</span>
      </label>
    </div>
    <div class="field">
      <label for="ttext">${t("Your Experience", "Su experiencia")} <span class="req">*</span></label>
      <textarea id="ttext" name="ttext" rows="6" required minlength="20" maxlength="2000" placeholder="${t("e.g., how homework or grading changes have affected your child's learning, confidence, or readiness (20-2,000 characters)", "Por ejemplo, cómo los cambios en tareas o calificaciones han afectado el aprendizaje, la confianza o la preparación de su hijo/a (20-2,000 caracteres)")}"></textarea>
    </div>
    <div class="field">
      <label for="temail">${t("Email (optional, never published)", "Correo electrónico (opcional, nunca se publica)")}</label>
      <input type="email" id="temail" name="temail" maxlength="200" placeholder="${t("you@example.com", "usted@example.com")}">
    </div>
    <div class="consent-box">
      <label class="checkbox">
        <input type="checkbox" id="consent_publish" name="consent_publish" required>
        <span>${t('I consent to this testimonial being reviewed and published on this website under the name shown above (or "Anonymous" if selected).', 'Consiento en que este testimonio se revise y publique en este sitio web con el nombre indicado arriba (o como "Anónimo/a" si se selecciona esa opción).')} <span class="req">*</span></span>
      </label>
    </div>
    <div class="hp" aria-hidden="true">
      <label>${t("Leave this field blank", "Deje este campo vacío")}<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    </div>
    ${turnstileEnabled ? `<div class="cf-turnstile" data-sitekey="${esc(turnstileSiteKey)}" data-language="${locale}"></div>` : ''}
    <button type="submit" class="btn btn-primary btn-large" id="tst-btn">${t("Submit Your Story", "Enviar su experiencia")}</button>
    <p id="tst-msg" class="form-msg" role="status" aria-live="polite"></p>
  </form>
</section>
</main>

<footer class="footer">
  <p>${t("This is an independent community petition. It is not affiliated with, endorsed by, or produced by Bellingham Public Schools.", "Esta es una petición comunitaria independiente. No está afiliada a Bellingham Public Schools ni cuenta con su respaldo ni ha sido elaborada por dicha institución.")}</p>
  <p>${t("Testimonials are reviewed by the petition organizers before publication; anonymous submissions are never publicly attributed.", "Los organizadores revisan los testimonios antes de publicarlos; las contribuciones anónimas nunca se atribuyen públicamente a sus autores.")}</p>
</footer>

<script>
(function () {
  ${clientSetup(locale)}
  var tform = document.getElementById('tst-form');
  var tmsg = document.getElementById('tst-msg');
  var tbtn = document.getElementById('tst-btn');
  tform.addEventListener('submit', function (e) {
    e.preventDefault();
    tmsg.textContent = '';
    tmsg.className = 'form-msg';
    if (!tform.checkValidity()) { tform.reportValidity(); return; }
    tbtn.disabled = true;
    tbtn.textContent = ${js(t("Submitting…", "Enviando…"))};
    var data = {};
    new FormData(tform).forEach(function (v, k) { data[k] = v; });
    fetch('/api/testimonial?lang=' + locale, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (res.ok) {
        tform.reset();
        tmsg.textContent = ${js(t("Thank you! Your story was submitted and will appear on the petition page after review.", "¡Gracias! Su experiencia se ha enviado y aparecerá en la página de la petición después de su revisión."))};
        tmsg.className = 'form-msg success';
      } else {
        tmsg.textContent = res.d.error || ${js(t("Something went wrong. Please try again.", "Algo salió mal. Inténtelo de nuevo."))};
        tmsg.className = 'form-msg error';
      }
    }).catch(function () {
      tmsg.textContent = ${js(t("Network error. Please try again.", "Error de conexión. Inténtelo de nuevo."))};
      tmsg.className = 'form-msg error';
    }).finally(function () {
      tbtn.disabled = false;
      tbtn.textContent = ${js(t("Submit Your Story", "Enviar su experiencia"))};
    });
  });
})();
</script>
</body>
</html>`;
}

export function renderConfirmPage(locale: Locale, ok: boolean, message: string): string {
  const t = (en: string, es: string) => translate(locale, en, es);
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t("Signature Confirmation - Bellingham Public Schools Petition", "Confirmación de firma - Petición de Bellingham Public Schools")}</title>
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head>
<body>
<nav class="nav">
  <a class="nav-brand" href="${publicUrl("/", locale)}">${t("BPS Homework Petition", "Petición sobre tareas de BPS")}</a>
</nav>
<main>
<section class="section" style="max-width:40rem;margin:4rem auto;text-align:center">
  <h2>${ok ? t("Signature Confirmed", "Firma confirmada") : t("Confirmation Problem", "Problema de confirmación")}</h2>
  <p>${esc(message)}</p>
  <p style="margin-top:1.5rem"><a class="btn btn-primary" href="${publicUrl("/", locale)}">${t("Back to the petition", "Volver a la petición")}</a></p>
</section>
</main>
</body>
</html>`;
}
