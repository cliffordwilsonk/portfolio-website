---
title: "Building an AI coach for the NSMQ"
description: "How I turned 585 YouTube videos of Ghana's National Science & Maths Quiz into a fine-tuned Llama 3 model small enough to run on a phone."
pubDate: 2025-12-03
updatedDate: 2026-12-03
tags: ["ai", "machine-learning", "llama", "nsmq"]
originalUrl: "https://cliffordwilson.netlify.app"
relatedProject: "fomla"
---

Everyone wants to build "AI" these days. Usually that means wrapping a prompt around the ChatGPT API and calling it a startup.

I didn't want to do that. I wanted a model that actually *knew* something specific: the **National Science and Maths Quiz (NSMQ)**, Ghana's biggest science competition for senior high schools.

Here's how I went from 585 raw YouTube videos to a quantised Llama 3 model that coaches students on quiz strategy.

## The mission: it's not the answer, it's the trick

Like many science students in Ghana, I entered senior high dreaming of the NSMQ stage. The hard truth is that knowing the textbook isn't enough.

The big schools don't dominate because they're smarter. They dominate because they know the **shortcuts**. They know you don't solve the full quadratic equation when you only need the sum of the roots.

Students in less-resourced schools have the raw talent but not that playbook. I wanted to give every student the shortcuts, whichever school they attend. But you can't just `pip install nsmq-tricks`. I had to build the data from scratch.

## Phase 1: collecting the data

The first step in any machine learning project isn't modelling; it's hoarding data. The historical quiz data I needed only existed on YouTube.

**Tools:** `yt-dlp` and `FFmpeg`.

I collected **585 videos**. Mobile data in Ghana isn't cheap, and I didn't need to watch contestants sweat, so my pipeline dropped the video streams and kept only the audio, converted to **16 kHz mono WAV**: the standard input for speech recognition. Even so, downloading slowly enough to avoid rate limits took **7 days**.

## Phase 2: cleaning, the unglamorous part

If you take one thing from this post, take this: **data quality beats data quantity.**

I started with 585 files and kept **432**, throwing away about **26%** of the dataset. Opening ceremonies, adverts and five minutes of crowd cheering all went. Feed that noise to a model and it starts reciting bank adverts in the middle of a calculus problem.

> Real AI engineering is mostly cleaning data. If you won't clean your data, don't bother training.

## Phase 3: turning sound into text

Next, I needed transcripts. I ran a transcription pipeline on **Microsoft Azure** across three `Standard_E8ds_v4` VMs: 24 vCPUs in total.

I chose **CPUs over GPUs** on purpose. `faster-whisper`, a CTranslate2 implementation of OpenAI's Whisper, is heavily optimised for modern CPUs, so paying for GPUs for plain batch transcription would have wasted money.

- **Runtime:** 96 hours (4 days)
- **Output:** timestamped text for all 432 recordings

## Phase 4: encoding the shortcuts

This is the secret sauce. I didn't want the AI to just solve problems; I wanted it to **teach the trick**, because in a timed competition speed is everything.

I designed a structured JSONL format for each example:

- **System:** the "NSMQ Coach" persona
- **User:** the science or maths question or riddle
- **Assistant:**
  1. **The answer:** the correct value
  2. **The strategy:** e.g. "Don't integrate this fully. Use the symmetry of the curve."
  3. **The trap:** e.g. "Most students forget the constant of integration here."

I used a larger, GPT-4-class model to transform the raw transcripts into this strategy-focused format, and I filtered hard: if an example couldn't explain the shortcut, it was cut. Only **260 of 432** transcripts (60%) survived, leaving about **20,000 tokens** of high-quality training data focused purely on strategy.

## Phase 5: fine-tuning

For training I moved to **Google Colab Pro+** with an **NVIDIA A100 (40 GB)**, using the **Unsloth** framework, which makes fine-tuning Llama 3 much faster and lighter on memory.

**Technique: LoRA (Low-Rank Adaptation).** Full fine-tuning updates every parameter in the model, which is expensive. LoRA freezes the base model and trains a small adapter, roughly 0.5–2% of the parameters, so I could teach it the NSMQ format without a cluster of H100s.

**Challenge: catastrophic forgetting.** At one point the model got so good at riddles that it forgot how to hold a normal conversation. I rebalanced the dataset and adjusted the system prompt to stop it collapsing into a pure riddle machine.

## Phase 6: shrinking it to fit a phone

The trained model was **6 GB in FP16**, far too big for a phone with 4 GB of RAM. I quantised it to **4-bit GGUF** with the `q4_k_m` method, bringing it down to **1.7 GB**, a 70% reduction.

## What I learned

This project changed how I see the job. I didn't hand-write every line of boilerplate. I used AI tools to generate the scraper and visualisation code, and spent my own time on the architecture, verifying the logic and debugging. That workflow turned what could have been a three-month project into a few intense weeks.

The result is a coach that doesn't just look up answers: it explains the shortcut and warns you about the trap, the way the best NSMQ coaches do. That idea, giving every student the playbook, is also what drives [Fomla](/projects/fomla/), my NSMQ study app.
