import type { NewsItem } from "./news";
import { BPS_SCHOOLS, GRADE_LEVELS } from "./signing";

function checkboxGrid(name: string, options: { value: string; label: string }[], scroll = false): string {
  return `<div class="check-grid${scroll ? " check-grid-scroll" : ""}" role="group" aria-label="${name}">${options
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

function renderTestimonialCard(t: PublicTestimonial, hidden = false): string {
  const date = new Date(t.submittedAt);
  const when = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const meta = [esc(t.relationship), when].filter(Boolean).join(" · ");
  return `<figure class="voice-card"${hidden ? ' aria-hidden="true"' : ""}>
  <blockquote>${esc(t.text)}</blockquote>
  <figcaption>${esc(t.name)}${meta ? `<span class="voice-meta">${meta}</span>` : ""}</figcaption>
</figure>`;
}

function renderTestimonials(testimonials: PublicTestimonial[], panelClass = "voices-panel"): string {
  if (testimonials.length === 0) {
    return `<p class="sidebar-note">No stories published yet. Be the first to share your family's experience.</p>`;
  }
  return `<div class="${panelClass}">${testimonials
    .map((t) => renderTestimonialCard(t))
    .join("\n")}</div>`;
}

function renderNews(items: NewsItem[]): string {
  return `<div class="sidebar-card">
    <h3>In the News: Bellingham Schools</h3>
    <ul class="related-links news-links">${items
      .map((n) => {
        const d = new Date(n.date);
        const when = isNaN(d.getTime())
          ? ""
          : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        return `<li>
        <a href="${esc(n.url)}" target="_blank" rel="noopener">
          ${esc(n.title)}
          <span class="src">${esc(n.source)}${when ? ` · ${when}` : ""}</span>
        </a>
      </li>`;
      })
      .join("\n")}</ul>
    <p class="sidebar-note">Recent education coverage from local outlets.</p>
  </div>`;
}

export function renderPage(turnstileEnabled: boolean, turnstileSiteKey: string, testimonials: PublicTestimonial[] = [], news: NewsItem[] = []): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Restore Meaningful K-12 Homework - Bellingham Public Schools Petition</title>
<meta name="description" content="Community petition urging Bellingham Public Schools to revise Procedure 2420 and restore meaningful, grade-appropriate homework and accountability standards across K-12.">
<link rel="preload" as="image" href="/images/hero-school.jpg">
<link rel="stylesheet" href="/styles.css">
${turnstileEnabled ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}
</head>
<body>
<nav class="nav">
  <a class="nav-brand" href="#top">BPS Homework Petition</a>
  <div class="nav-links">
    <a href="#petition">The Petition</a>
    <a href="#data">The Data</a>
    <a href="/share">Share Your Story</a>
    <a href="#requests">Our Requests</a>
    <a href="#sign" class="nav-cta">Sign Now</a>
  </div>
</nav>

<header class="hero" id="top">
  <div class="hero-inner">
    <p class="hero-kicker">Bellingham Public Schools &middot; Community Petition</p>
    <h1>Restore Meaningful K-12 Homework and Accountability Standards</h1>
    <p class="hero-sub">A petition to the Bellingham Public Schools Board of Directors and Superintendent Dr.&nbsp;Greg Baker to revisit and revise Procedure&nbsp;2420 (Grading and Progress Reports) — restoring grade-appropriate homework on a graduated scale, from nightly shared reading in kindergarten to real coursework in high school.</p>
    <div class="hero-actions">
      <a href="#petition" class="btn btn-ghost">Read the Full Petition</a>
      <a href="#sign" class="btn btn-primary">Sign the Petition</a>
    </div>
    <div class="signature-counter">
      <span class="counter-number" id="sig-count">&hellip;</span>
      <span class="counter-label">community members have signed</span>
    </div>
  </div>
</header>

<div class="layout">
<aside class="left-rail">
<nav class="section-nav" aria-label="Petition sections">
  <p class="section-nav-title">In this petition</p>
  <a href="#petition"><span>01</span>Petition</a>
  <a href="#background"><span>02</span>Background</a>
  <a href="#data"><span>03</span>Data</a>
  <a href="#research"><span>04</span>Research</a>
  <a href="#enrollment"><span>05</span>Enrollment</a>
  <a href="#impacts"><span>06</span>Impacts</a>
  <a href="#requests"><span>07</span>Requests</a>
  <a href="#sign"><span>08</span>Sign</a>
  <a href="#voices"><span>09</span>Voices</a>
  <a href="#top" class="section-nav-top">Back to top</a>
</nav>
<div class="sidebar-card left-related">
  <h3>Related Petitions</h3>
  <ul class="related-links">
    <li>
      <a href="https://www.change.org/p/vote-of-no-confidence-in-bellingham-public-schools-superintendent-greg-baker" target="_blank" rel="noopener">
        Vote of No Confidence in BPS Superintendent Greg Baker
        <span class="src">change.org</span>
      </a>
    </li>
  </ul>
  <p class="sidebar-note">Community petitions run independently of this site.</p>
</div>
</aside>
<main>
<section class="section" id="petition">
  <h2><span class="sec-num">1</span> Petition Statement &amp; Call to Action</h2>
  <p>We, the undersigned parents, guardians, and community members of Bellingham Public Schools (BPS), respectfully petition the Board of Directors and Superintendent Dr. Greg Baker to revisit and revise Bellingham Public Schools <a href="https://www.bellinghamschools.org/school-board/policies-procedures/policy-details/~board/policies-procedures/post/2420-procedure-grading-and-progress-reports" target="_blank" rel="noopener">Procedure 2420, Grading and Progress Reports</a>. Specifically, we urge the district to restore structured, required homework scaled gradually by grade (from nightly shared reading in kindergarten to substantial coursework in high school) alongside meaningful accountability for student practice, task completion, and timeliness across grades K-12.</p>
  <p>Eliminating graded and required homework, while removing behavioral accountability for effort, completion, and deadlines, places students at risk of long-term academic setbacks. Without regular independent practice and clear expectations for responsibility, students lose vital opportunities to build the study habits, self-discipline, and foundational mastery required for higher education, career readiness, and civic life. Shifting away from rigorous, transparent academic standards also erodes community confidence in our public schools at a critical moment for the district.</p>
</section>

<section class="section" id="background">
  <h2><span class="sec-num">2</span> Background: What the Policy Says &amp; Why the District Adopted It</h2>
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
</section>

<section class="section" id="data">
  <h2><span class="sec-num">3</span> Supporting Data &amp; Community Context</h2>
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
</section>

<section class="section" id="research">
  <h2><span class="sec-num">4</span> What the Research Says About Homework &amp; Achievement</h2>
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
</section>

<section class="section" id="enrollment">
  <h2><span class="sec-num">5</span> Enrollment Decline &amp; the Rise of Alternatives in Whatcom County</h2>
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
</section>

<section class="section" id="impacts">
  <h2><span class="sec-num">6</span> Broader Impacts of Eliminating Required Homework</h2>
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
</section>

<section class="section" id="requests">
  <h2><span class="sec-num">7</span> Our Specific Requests to the Board</h2>
  <p>We respectfully urge the Bellingham Public Schools Board of Directors to take the following four actions:</p>
  <ol class="requests">
    <li><strong>Revise Procedure 2420:</strong> Amend the procedure to restore clear homework guidelines on a graduated scale: nightly shared reading (no written homework) in kindergarten, roughly 10 minutes per night per grade level through elementary school (per the NEA/PTA-endorsed "10-minute rule"), and structured skill practice with clear deadline expectations in middle and high school.</li>
    <li><strong>Restore Accountability for Practice &amp; Timeliness:</strong> Permit educators to assign modest, clearly capped grade weight to the completion and timely submission of formative homework and practice alongside summative assessments.</li>
    <li><strong>Publish Transparency Data:</strong> Publicly release any parent, student, or staff survey results used to justify Procedure 2420, together with longitudinal district Math and ELA assessment trends prior to and following policy implementation.</li>
    <li><strong>Convene a Balanced Parent-Teacher Task Force:</strong> Establish a representative task force comprising parents, guardians, and educators across elementary, middle, and high schools to recommend practical, transparent homework and grading guidelines ahead of the upcoming school year.</li>
  </ol>
</section>

<section class="section sign-section" id="sign">
  <h2><span class="sec-num">8</span> Sign the Petition</h2>
  <p>To maximize participation across the community, signatures for this petition are collected electronically. Your typed name, combined with your consent below, serves as your legally binding electronic signature under the federal ESIGN Act and Washington's Uniform Electronic Transactions Act (RCW 1.80).</p>

  <form id="sign-form" class="sign-form" novalidate>
    <div class="form-row">
      <div class="field">
        <label for="name">Full Legal Name <span class="req">*</span></label>
        <input type="text" id="name" name="name" required autocomplete="name" maxlength="120" placeholder="Your full legal name">
        <p class="hint">Your typed name will be recorded as your electronic signature: <code>/s/ Your Name</code></p>
      </div>
      <div class="field">
        <label for="email">Email Address <span class="req">*</span></label>
        <input type="email" id="email" name="email" required autocomplete="email" maxlength="200" placeholder="you@example.com">
        <p class="hint">Required for verification; kept confidential and never published.</p>
      </div>
    </div>
    <div class="form-row">
      <div class="field">
        <label for="relationship">Relationship to District <span class="req">*</span></label>
        <select id="relationship" name="relationship" required>
          <option value="">Select one…</option>
          <option value="Parent/Guardian">Parent/Guardian</option>
          <option value="Educator">Educator</option>
          <option value="Student">Student</option>
          <option value="Community Member">Community Member</option>
        </select>
      </div>
      <div class="field">
        <label for="zip">ZIP Code</label>
        <input type="text" id="zip" name="zip" inputmode="numeric" maxlength="10" placeholder="98225">
        <p class="hint">Optional; helps confirm local residency.</p>
      </div>
    </div>
    <div class="field">
      <span class="field-label">School(s) Attended</span>
      ${checkboxGrid("schools", BPS_SCHOOLS.map((s) => ({ value: s, label: s })), true)}
      <p class="hint">Select all that apply (optional).</p>
    </div>
    <div class="field">
      <span class="field-label">Grade Level(s)</span>
      ${checkboxGrid("grades", GRADE_LEVELS.map((g) => ({ value: g, label: g === "K" ? "Kindergarten" : `Grade ${g}` })))}
      <p class="hint">Select all that apply (optional).</p>
    </div>
    <div class="field">
      <label for="comment">Optional Comment</label>
      <textarea id="comment" name="comment" rows="3" maxlength="1000" placeholder="Brief note on why this issue matters to your family (kept private)"></textarea>
    </div>

    <div class="consent-box">
      <label class="checkbox">
        <input type="checkbox" id="consent_petition" name="consent_petition" required>
        <span>By checking this box and submitting this form, I affirm my support for restoring meaningful K-12 homework, structured academic practice, and student accountability standards in Bellingham Public Schools. <span class="req">*</span></span>
      </label>
      <label class="checkbox">
        <input type="checkbox" id="consent_esign" name="consent_esign" required>
        <span>I consent to sign this petition electronically and intend for my typed name above to serve as my legally binding electronic signature, pursuant to the federal ESIGN Act and RCW 1.80 (Washington UETA). <span class="req">*</span></span>
      </label>
    </div>

    <div class="hp" aria-hidden="true">
      <label>Leave this field blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    </div>

    ${turnstileEnabled ? `<div class="cf-turnstile" data-sitekey="${turnstileSiteKey}"></div>` : ''}

    <button type="submit" class="btn btn-primary btn-large" id="submit-btn">Sign the Petition</button>
    <p id="form-msg" class="form-msg" role="status" aria-live="polite"></p>
  </form>

  <div id="sign-success" class="sign-success" hidden>
    <h3>Thank you for signing!</h3>
    <p>Your signature has been recorded as <code id="sig-as"></code> with a timestamp and audit record. Please share this petition with other Bellingham families.</p>
    <div class="signature-counter inline">
      <span class="counter-number" id="sig-count-2">&hellip;</span>
      <span class="counter-label">total signatures</span>
    </div>
  </div>
</section>

<section class="section" id="voices">
  <h2><span class="sec-num">9</span> Community Voices</h2>
  <p>Comments and stories from Bellingham parents, educators, and students. Submissions are reviewed by petition organizers before publication; you may post your name or remain anonymous.</p>
  ${renderTestimonials(testimonials, "voices-grid")}
  <p style="margin-top:1.2rem"><a class="btn btn-primary" href="/share">Share Your Story</a></p>
</section>
</main>
<aside class="sidebar">
  ${renderNews(news)}
</aside>
</div>

<div class="share-rail" role="group" aria-label="Share this petition">
  <a id="share-fb" target="_blank" rel="noopener" title="Share on Facebook" aria-label="Share on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.9V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V11H8v3h2.8v8h2.7z"/></svg></a>
  <a id="share-x" target="_blank" rel="noopener" title="Share on X" aria-label="Share on X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3zm-1.1 16.1h1.7L7.5 4.8H5.7l11.1 14.3z"/></svg></a>
  <a id="share-email" title="Share by email" aria-label="Share by email"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm8 7.4L5.1 7h13.8L12 12.4zM5 8.3V17h14V8.3l-7 5.7-7-5.7z"/></svg></a>
  <a id="share-sms" title="Share by text message" aria-label="Share by text message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a1 1 0 011 1v13a1 1 0 01-1 1H8l-5 4V4a1 1 0 011-1zm3 7v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z"/></svg></a>
  <button type="button" id="share-copy" class="share-copy" title="Copy petition link" aria-label="Copy petition link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h11a1 1 0 011 1v13h-2V5H8V3zM5 7h11a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V8a1 1 0 011-1zm1 2v11h9V9H6z"/></svg></button>
</div>

<a href="#top" class="back-to-top" aria-label="Back to top">&uarr;</a>

<footer class="footer">
  <p>This is an independent community petition. It is not affiliated with, endorsed by, or produced by Bellingham Public Schools.</p>
  <p>Signature records (name, email, timestamp, and consent record) are retained securely and provided to the Bellingham Public Schools Board of Directors upon petition submission. Email addresses are never published. Testimonials are reviewed by the petition organizers before publication; anonymous submissions are never publicly attributed.</p>
  <p class="legal">Electronic signatures on this petition are collected under the federal ESIGN Act and Washington's Uniform Electronic Transactions Act (RCW 1.80). Acceptance of electronic signatures for school board petitions remains subject to district policy.</p>
  <p class="legal">Data and statistics on this page are compiled from the cited public sources, are believed accurate as of the dates shown, and are provided for informational purposes only without warranty of any kind. Nothing on this site constitutes legal advice. References to Bellingham Public Schools, its policies, and its personnel are nominative and made for the purpose of public commentary and petitioning under the First Amendment and Article I, Section 5 of the Washington Constitution.</p>
  <p class="legal">Hero photo by <a href="https://unsplash.com/@cdc" target="_blank" rel="noopener" style="color:#b8c6d9;">CDC</a> on Unsplash.</p>
</footer>

<script>
(function () {
  // Share links — built from the current URL so they work on any domain/subdomain.
  var pageUrl = location.href.split('#')[0];
  var shareText = 'Restore meaningful homework and accountability in Bellingham Public Schools — sign the petition:';
  var enc = encodeURIComponent;
  var fb = document.getElementById('share-fb');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + enc(pageUrl);
  var x = document.getElementById('share-x');
  if (x) x.href = 'https://twitter.com/intent/tweet?url=' + enc(pageUrl) + '&text=' + enc('Restore meaningful homework and accountability in Bellingham Public Schools — sign the petition');
  var em = document.getElementById('share-email');
  if (em) em.href = 'mailto:?subject=' + enc('Bellingham schools homework petition') + '&body=' + enc('I thought you might want to see this community petition on restoring meaningful homework in Bellingham Public Schools:\\n\\n' + pageUrl);
  var sms = document.getElementById('share-sms');
  if (sms) sms.href = 'sms:?&body=' + enc(shareText + ' ' + pageUrl);
  var copyBtn = document.getElementById('share-copy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    function done() {
      copyBtn.classList.add('copied');
      copyBtn.title = 'Link copied!';
      copyBtn.setAttribute('aria-label', 'Link copied!');
      setTimeout(function () {
        copyBtn.classList.remove('copied');
        copyBtn.title = 'Copy petition link';
        copyBtn.setAttribute('aria-label', 'Copy petition link');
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
        countEl.textContent = d.count.toLocaleString();
        var c2 = document.getElementById('sig-count-2');
        if (c2) c2.textContent = d.count.toLocaleString();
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
    btn.textContent = 'Signing…';
    var data = {};
    new FormData(form).forEach(function (v, k) {
      if (data[k] === undefined) data[k] = v;
      else if (Array.isArray(data[k])) data[k].push(v);
      else data[k] = [data[k], v];
    });
    fetch('/api/sign', {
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
        refreshCount();
        s.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        msg.textContent = res.d.error || 'Something went wrong. Please try again.';
        msg.className = 'form-msg error';
      }
    }).catch(function () {
      msg.textContent = 'Network error. Please try again.';
      msg.className = 'form-msg error';
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'Sign the Petition';
    });
  });
})();
</script>
</body>
</html>`;
}

export function renderSharePage(turnstileEnabled: boolean, turnstileSiteKey: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Share Your Story - Bellingham Public Schools Petition</title>
<meta name="description" content="Share how homework and grading changes in Bellingham Public Schools have affected your family. Submissions are reviewed before publication.">
<link rel="stylesheet" href="/styles.css">
${turnstileEnabled ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}
</head>
<body>
<nav class="nav">
  <a class="nav-brand" href="/">BPS Homework Petition</a>
  <div class="nav-links">
    <a href="/#petition">The Petition</a>
    <a href="/#data">The Data</a>
    <a href="/#sign" class="nav-cta">Sign Now</a>
  </div>
</nav>

<main>
<section class="section">
  <h2>Share Your Story</h2>
  <p>Real experiences from Bellingham families, educators, and students help show the Board why meaningful homework and accountability matter. Submissions are reviewed before publication; you may share your name or remain anonymous.</p>

  <form id="tst-form" class="sign-form" novalidate>
    <div class="form-row">
      <div class="field">
        <label for="tname">Your Name <span class="req">*</span></label>
        <input type="text" id="tname" name="tname" required maxlength="120" placeholder="Your name">
      </div>
      <div class="field">
        <label for="trelationship">Relationship to District</label>
        <select id="trelationship" name="trelationship">
          <option value="">Select one (optional)…</option>
          <option value="Parent/Guardian">Parent/Guardian</option>
          <option value="Educator">Educator</option>
          <option value="Student">Student</option>
          <option value="Community Member">Community Member</option>
        </select>
      </div>
    </div>
    <div class="field">
      <label class="checkbox">
        <input type="checkbox" id="tanonymous" name="tanonymous">
        <span><strong>Publish anonymously</strong>; your testimonial will be shown under "Anonymous" instead of your name.</span>
      </label>
    </div>
    <div class="field">
      <label for="ttext">Your Experience <span class="req">*</span></label>
      <textarea id="ttext" name="ttext" rows="6" required minlength="20" maxlength="2000" placeholder="e.g., how homework or grading changes have affected your child's learning, confidence, or readiness (20-2,000 characters)"></textarea>
    </div>
    <div class="field">
      <label for="temail">Email (optional, never published)</label>
      <input type="email" id="temail" name="temail" maxlength="200" placeholder="you@example.com">
    </div>
    <div class="consent-box">
      <label class="checkbox">
        <input type="checkbox" id="consent_publish" name="consent_publish" required>
        <span>I consent to this testimonial being reviewed and published on this website under the name shown above (or "Anonymous" if selected). <span class="req">*</span></span>
      </label>
    </div>
    <div class="hp" aria-hidden="true">
      <label>Leave this field blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    </div>
    ${turnstileEnabled ? `<div class="cf-turnstile" data-sitekey="${turnstileSiteKey}"></div>` : ''}
    <button type="submit" class="btn btn-primary btn-large" id="tst-btn">Submit Your Story</button>
    <p id="tst-msg" class="form-msg" role="status" aria-live="polite"></p>
  </form>
</section>
</main>

<footer class="footer">
  <p>This is an independent community petition. It is not affiliated with, endorsed by, or produced by Bellingham Public Schools.</p>
  <p>Testimonials are reviewed by the petition organizers before publication; anonymous submissions are never publicly attributed.</p>
</footer>

<script>
(function () {
  var tform = document.getElementById('tst-form');
  var tmsg = document.getElementById('tst-msg');
  var tbtn = document.getElementById('tst-btn');
  tform.addEventListener('submit', function (e) {
    e.preventDefault();
    tmsg.textContent = '';
    tmsg.className = 'form-msg';
    if (!tform.checkValidity()) { tform.reportValidity(); return; }
    tbtn.disabled = true;
    tbtn.textContent = 'Submitting…';
    var data = {};
    new FormData(tform).forEach(function (v, k) { data[k] = v; });
    fetch('/api/testimonial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (res.ok) {
        tform.reset();
        tmsg.textContent = 'Thank you! Your story was submitted and will appear on the petition page after review.';
        tmsg.className = 'form-msg success';
      } else {
        tmsg.textContent = res.d.error || 'Something went wrong. Please try again.';
        tmsg.className = 'form-msg error';
      }
    }).catch(function () {
      tmsg.textContent = 'Network error. Please try again.';
      tmsg.className = 'form-msg error';
    }).finally(function () {
      tbtn.disabled = false;
      tbtn.textContent = 'Submit Your Story';
    });
  });
})();
</script>
</body>
</html>`;
}
