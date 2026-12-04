---
title: "Going back to HTML, CSS and JavaScript"
description: "Why I revisited the fundamentals, what localStorage reminded me about, and why relearning isn't falling behind."
pubDate: 2026-05-29
updatedDate: 2026-12-03
tags: ["javascript", "web-development", "frontend", "learning"]
originalUrl: "https://cliffordwilson.netlify.app"
---

Today I went back to the roots.

When you're chasing big things in tech (startups, AI, blockchain, backend systems and a hundred other topics at once), it's easy to forget how much the fundamentals matter. So I sat down and revisited HTML, CSS and JavaScript.

Honestly? It felt good. Coming back to the basics after time spent on advanced topics is like replaying the first level of a game with better gear: you notice things you completely missed the first time.

## Rediscovering localStorage

One thing I refreshed today was `localStorage`. It looks like a tiny feature, but think about it: the browser remembers information even after you refresh the page. That still feels a little magical to me.

```javascript
// Save a value
localStorage.setItem('username', 'Clifford');

// Read it back, even after a refresh
const user = localStorage.getItem('username');
console.log(user); // "Clifford"
```

Simple? Yes. Powerful? Also yes. A few lines like these make beginner projects feel real:

- to-do and notes apps that keep your list
- theme switchers that remember dark mode
- quizzes that save your progress
- apps that remember user settings

Before I understood this properly, websites felt static to me. Now I see how small browser features can make an app feel alive. (This site uses the same trick to remember whether you chose the light or dark theme.)

## The funny thing about learning tech

You learn something. You forget it. You relearn it. Then one day you understand it at a deeper level.

That cycle used to frustrate me. Now I know that's just how programming works. Every revisit strengthens the foundation. Experienced developers read the docs and relearn things they haven't touched in a while too, because tech moves too fast for anyone to master everything for good.

The goal isn't memorisation. It's becoming comfortable enough to relearn and rebuild quickly.

## Small progress is still progress

Online, I see developers building AI systems, SaaS startups, complex animations and full-stack apps with a million technologies. Meanwhile, I'm revisiting `localStorage` 😭.

But that comparison mindset is dangerous. Every advanced developer once learned to centre a div and store data in the browser. Nobody skipped the basics, and mastering fundamentals probably matters more than chasing a new framework every week.

## Final thoughts

Today wasn't about building something revolutionary. It was about sharpening the basics, and every time I do that, I become a better developer.

So if you're relearning "simple" things and feel behind:

> You're not behind. You're building depth, and depth lasts longer than hype.
