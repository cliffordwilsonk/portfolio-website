---
title: "Fomla: NSMQ Pocket Tutor"
summary: "An Android app that helps senior high students in Ghana prepare for the National Science & Maths Quiz, with lessons, drills and quiz-style games."
order: 1
kind: flagship
platform: android
role: "Founder & solo developer, Goshen Labs"
stack: ["React Native", "Expo", "TypeScript", "Zustand", "Expo SQLite", "Firebase", "AdMob", "Google Play Billing"]
live: "https://play.google.com/store/apps/details?id=com.nsmq.pockettutor"
cover: "../../assets/projects/fomla-screen-1.jpg"
coverAlt: "Fomla's Study Hub screen, listing chemistry lessons such as Boyle's Law and the periodic table"
coverCaption: "Pocket textbook lessons"
gallery:
  - { src: "../../assets/projects/fomla-screen-2.jpg", alt: "A riddle round in Fomla with clues revealed one at a time", caption: "Riddles, clue by clue" }
  - { src: "../../assets/projects/fomla-screen-3.jpg", alt: "Problem of the Day with a step-by-step solution", caption: "Worked solutions" }
  - { src: "../../assets/projects/fomla-screen-4.jpg", alt: "The biology skill tree showing completed topics", caption: "Skill trees and progress" }
relatedNote: "building-an-ai-coach-for-nsmq"
---

## The problem

Every science student in Ghana knows the NSMQ. Most of them also know that the schools that win don't just know the textbook. They know the shortcuts: which questions you can answer from the sum of the roots, which riddle clues give the answer away early. Students in less-resourced schools have the talent but rarely get that coaching.

Fomla puts that coaching in a pocket. It works on cheap Android phones, and the core study content works offline, because data in Ghana isn't free.

## What it does

- **Study Hub:** pocket-textbook lessons across Maths, Physics, Chemistry and Biology, organised subject → topic
- **Drills in the real quiz formats:** True/False, Riddles and standard questions, each with a step-by-step solution
- **Game modes:** Problem of the Day, Speed Race and Riddle Arena
- **Skill trees and progress tracking** that carry across sessions
- **10,000+ questions** across hundreds of topics

## How it's built

- **React Native + Expo** with strict TypeScript, so one codebase ships fast
- **Expo SQLite** holds the whole question bank on the device, so lessons and drills load instantly without a connection
- **Zustand + AsyncStorage** keep progress locally, with **Firebase** for accounts, sync and referrals
- **AdMob and Google Play Billing** fund it: free with ads, and Premium for students who want more

## Related research: an AI NSMQ coach

Alongside the app, I experimented with fine-tuning a Llama-3 model on 432 hours of past NSMQ contests so it explains the trick, not just the answer. I wrote up the whole pipeline, from scraping to a 1.7 GB quantised model, in [Building an AI coach for the NSMQ](/notes/building-an-ai-coach-for-nsmq/).

## Where it is now

Fomla is live on Google Play, published by my studio Goshen Labs, and its install count keeps climbing as students prepare for each new NSMQ season.
