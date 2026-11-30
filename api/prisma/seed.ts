// Fills the local database with demo posts, readers and comments.
// Run it from the api folder with: npm run seed
//
// Safe to run again: it only replaces its own posts (matched by seoName)
// and its own reader accounts (emails ending in @homerow.test).
// Your real accounts and posts are left alone.
import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma";

const DEMO_PASSWORD = "password123";

const readers = [
  { email: "mia@homerow.test", name: "Mia Kovač" },
  { email: "tomas@homerow.test", name: "Tomas Petraitis" },
  { email: "lena@homerow.test", name: "Lena Fischer" },
  { email: "sam@homerow.test", name: "Sam Okafor" },
];

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

// A stable placeholder photo for each post (same seed = same image).
function thumbnail(seoName: string) {
  return `https://picsum.photos/seed/${seoName}/1200/630`;
}

type SeedPost = {
  seoName: string;
  title: string;
  description: string;
  content: string;
  published: boolean;
  daysAgo: number;
  // [reader index, comment text, days ago]
  comments: [number, string, number][];
};

const posts: SeedPost[] = [
  {
    seoName: "why-i-switched-to-a-split-keyboard",
    title: "Why I switched to a split keyboard",
    description:
      "Six months on a split ergonomic board: the painful first week, the layout I settled on, and whether my wrists noticed.",
    published: true,
    daysAgo: 2,
    content: `
<p>I resisted split keyboards for years. They looked like something from a sci-fi set, and I was fast enough on a normal board. Then my right wrist started aching every evening.</p>
<h2>The first week</h2>
<p>My typing speed dropped from around 90 words per minute to about 35. Keys I hit with the "wrong" hand, like <code>B</code> and <code>Y</code>, suddenly had no home.</p>
<ul>
  <li>Day 1: everything is wrong.</li>
  <li>Day 3: letters are fine, symbols are a disaster.</li>
  <li>Day 7: back to about 70 wpm.</li>
</ul>
<h2>Was it worth it?</h2>
<p>Yes. My shoulders sit wider, my wrists stay straight, and the evening ache is gone. If you type all day, try one for a month before you decide.</p>`,
    comments: [
      [0, "The day 3 symbol struggle is so real. I still look for the brackets sometimes.", 1],
      [2, "Which switches did you go with? I'm torn between linear and tactile.", 1],
    ],
  },
  {
    seoName: "react-query-in-plain-words",
    title: "React Query in plain words",
    description:
      "Query keys, stale data and invalidation explained without the jargon, using a blog's post list as the example.",
    published: true,
    daysAgo: 6,
    content: `
<p>React Query solves one problem: keeping data from your server in sync with what your components show.</p>
<h2>The query key is a label</h2>
<p>The key does not decide <em>what</em> gets fetched. Your <code>queryFn</code> does that. The key is the label the result is stored under, so other components can find it.</p>
<pre><code>useQuery({
  queryKey: ["posts"],
  queryFn: getPosts,
});</code></pre>
<h2>Invalidation</h2>
<p>After you change data on the server, tell React Query the label is out of date:</p>
<pre><code>queryClient.invalidateQueries({ queryKey: ["posts"] });</code></pre>
<p>Every component that uses that key refetches. No manual state copying needed.</p>`,
    comments: [
      [1, "\"The key is a label\" finally made it click for me, thanks.", 5],
      [3, "Would love a follow-up on optimistic updates.", 4],
      [0, "Seconding the optimistic updates request!", 3],
    ],
  },
  {
    seoName: "a-gentle-intro-to-jwt-cookies",
    title: "JWTs in httpOnly cookies, gently",
    description:
      "Where to keep a login token in the browser, why httpOnly cookies are a good default, and what they don't protect you from.",
    published: true,
    daysAgo: 11,
    content: `
<p>When a user logs in, the server needs a way to remember them on the next request. A JSON Web Token is one way to do that.</p>
<h2>Why a cookie?</h2>
<p>An <code>httpOnly</code> cookie can't be read by JavaScript in the page. If someone manages to run a script on your site, they still can't copy the token.</p>
<h2>What it doesn't fix</h2>
<p>The browser sends cookies automatically, so you still need to think about cross-site requests. A <code>SameSite</code> setting on the cookie handles most of that.</p>
<blockquote><p>Rule of thumb: the user's id and role come from the verified token, never from the request body.</p></blockquote>`,
    comments: [
      [2, "The blockquote at the end should be printed on every backend dev's monitor.", 10],
    ],
  },
  {
    seoName: "keycap-profiles-explained",
    title: "Keycap profiles, explained",
    description:
      "Cherry, OEM, SA, XDA: what the letters mean, how each one feels, and which to pick for your first custom board.",
    published: true,
    daysAgo: 15,
    content: `
<p>Keycap profile is the shape and height of each key. It changes how a board looks and how your fingers travel across it.</p>
<h2>The common ones</h2>
<ul>
  <li><strong>Cherry:</strong> low and sculpted. A safe first choice.</li>
  <li><strong>OEM:</strong> a bit taller. What most prebuilt boards ship with.</li>
  <li><strong>SA:</strong> tall and round. Loud, retro, and a lot of fun.</li>
  <li><strong>XDA:</strong> flat and uniform, so every key fits every row.</li>
</ul>
<p>If you're not sure, start with Cherry. You can always buy a second set.</p>`,
    comments: [
      [3, "SA gang. My desk sounds like a typewriter and I love it.", 14],
      [1, "XDA's \"every key fits every row\" is underrated when you're remapping.", 13],
    ],
  },
  {
    seoName: "prisma-migrations-without-fear",
    title: "Prisma migrations without fear",
    description:
      "What actually happens when a migration fails, how to recover, and the one setting that stops you losing data.",
    published: true,
    daysAgo: 21,
    content: `
<p>The first failed migration feels like the end of the world. It usually isn't. Postgres refuses the change and your data stays put.</p>
<h2>Read before you apply</h2>
<pre><code>npx prisma migrate dev --create-only --name add_user_name</code></pre>
<p>This writes the SQL file but doesn't run it. Open it, check for <code>DROP</code> statements, then apply.</p>
<h2>Adding a column to a full table</h2>
<p>A required column with no default can't be added to a table that already has rows. Make it optional (<code>String?</code>) or give it a default.</p>`,
    comments: [
      [0, "--create-only saved me from dropping a whole table last week.", 20],
    ],
  },
  {
    seoName: "my-minimal-desk-setup",
    title: "My minimal desk setup for 2026",
    description:
      "One monitor, one keyboard, one lamp. A tour of the desk I write code at, and what I removed from it.",
    published: true,
    daysAgo: 28,
    content: `
<p>Over the last year I've removed more things from my desk than I've added. Here's what survived.</p>
<ul>
  <li>A single 27" monitor at eye height.</li>
  <li>A 65% keyboard with a soft wrist rest.</li>
  <li>A warm desk lamp for the evenings.</li>
</ul>
<p>Fewer things means fewer distractions, and the desk takes thirty seconds to clean.</p>`,
    comments: [
      [2, "65% is the sweet spot. I never missed the function row.", 27],
      [3, "What lamp is that? The warm light sounds nice.", 26],
      [1, "Thirty-second cleanup is the real selling point here.", 25],
    ],
  },
  {
    seoName: "writing-express-middleware",
    title: "Writing your own Express middleware",
    description:
      "Draft: a step-by-step look at middleware factories, with an auth check as the example.",
    published: false,
    daysAgo: 1,
    content: `
<p>A middleware either sends a response or calls <code>next()</code>. Never both, never neither.</p>
<p>This post is still a draft.</p>`,
    comments: [],
  },
  {
    seoName: "deploying-a-monorepo",
    title: "Deploying a small monorepo",
    description:
      "Draft: an API on one host, two React frontends on another, and the environment variables that tie them together.",
    published: false,
    daysAgo: 0,
    content: `<p>Notes for an upcoming post about deploying an API and two frontends separately.</p>`,
    comments: [],
  },
];

async function main() {
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Use your existing admin as the author, so you can edit the posts
  // from the admin app. Only create a demo admin if there is none yet.
  let admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: { id: "asc" },
  });

  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: "admin@homerow.test",
        name: "Homerow Admin",
        password: hashedPassword,
        role: "ADMIN",
      },
    });
    console.log(`Created demo admin: admin@homerow.test / ${DEMO_PASSWORD}`);
  }

  const readerUsers: { id: number }[] = [];
  for (const reader of readers) {
    const user = await prisma.user.upsert({
      where: { email: reader.email },
      update: { name: reader.name },
      create: { ...reader, password: hashedPassword },
    });
    readerUsers.push(user);
  }

  // Remove the previous run's demo posts. Their comments go with them
  // (onDelete: Cascade in the schema).
  const { count } = await prisma.post.deleteMany({
    where: { seoName: { in: posts.map((post) => post.seoName) } },
  });
  if (count > 0) console.log(`Removed ${count} old demo posts`);

  for (const post of posts) {
    await prisma.post.create({
      data: {
        title: post.title,
        description: post.description,
        seoName: post.seoName,
        content: post.content.trim(),
        thumbnailUrl: thumbnail(post.seoName),
        published: post.published,
        createdAt: daysAgo(post.daysAgo),
        author: { connect: { id: admin.id } },
        comments: {
          create: post.comments.map(([readerIndex, text, days]) => ({
            text,
            createdAt: daysAgo(days),
            user: { connect: { id: readerUsers[readerIndex].id } },
          })),
        },
      },
    });
  }

  const published = posts.filter((post) => post.published).length;
  console.log(
    `Seeded ${posts.length} posts (${published} published, ${posts.length - published} drafts) by ${admin.email}`,
  );
  console.log(
    `Reader logins: ${readers.map((r) => r.email).join(", ")} / ${DEMO_PASSWORD}`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
