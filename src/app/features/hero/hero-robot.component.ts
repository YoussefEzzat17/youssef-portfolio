import { Component } from '@angular/core';

/**
 * A robot drawn in CSS 3D. Every size is a multiple of --u (default 1cqw of the
 * nearest container), so the parent scales the whole robot by setting --u. It has
 * no logic of its own: it turns its head and eyes from the inherited --gx / --gy
 * custom properties (-1..1), which the hero sets from the cursor position. Two
 * copies render (one per half, for the split on scroll) and both follow the same
 * variables, so they always match.
 */
@Component({
  selector: 'app-hero-robot',
  standalone: true,
  template: `
    <div class="bot">
      <div class="bot__float">
        <div class="bot__head">
          <div class="face face--front">
            <div class="visor">
              <span class="eye eye--left"></span>
              <span class="eye eye--right"></span>
            </div>
            <span class="mouth"></span>
          </div>
          <div class="face face--back"></div>
          <div class="face face--left"><span class="ear"></span></div>
          <div class="face face--right"><span class="ear"></span></div>
          <div class="face face--top"></div>
          <div class="face face--bottom"></div>
          <div class="antenna"><span class="antenna__ball"></span></div>
        </div>

        <div class="bot__body">
          <div class="body body--front"><span class="chest"></span></div>
          <div class="body body--left"></div>
          <div class="body body--right"></div>
          <div class="body body--top"></div>
        </div>
      </div>
      <div class="bot__shadow"></div>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      perspective: calc(90 * var(--u, 1cqw));
      pointer-events: none;

      /* Head and body boxes, in screen-width units */
      --hw: calc(24 * var(--u, 1cqw));
      --hh: calc(20 * var(--u, 1cqw));
      --hd: calc(20 * var(--u, 1cqw));
      --bw: calc(18 * var(--u, 1cqw));
      --bh: calc(11 * var(--u, 1cqw));
      --bd: calc(12 * var(--u, 1cqw));
    }

    .bot {
      position: relative;
      translate: 0 calc(4 * var(--u, 1cqw));
      transform-style: preserve-3d;
    }

    .bot__float {
      transform-style: preserve-3d;
      animation: bot-float 4s ease-in-out infinite;
    }

    @keyframes bot-float {
      50% {
        translate: 0 -calc(1.6 * var(--u, 1cqw));
      }
    }

    /* ── Head ── */
    .bot__head {
      position: relative;
      width: var(--hw);
      height: var(--hh);
      margin-inline: auto;
      transform-style: preserve-3d;
      transform: rotateY(calc(var(--gx, 0) * 38deg)) rotateX(calc(var(--gy, 0) * -22deg));
    }

    .face {
      position: absolute;
      border-radius: calc(1.6 * var(--u, 1cqw));
    }

    .face--front,
    .face--back {
      inset: 0;
    }

    .face--front {
      background: linear-gradient(160deg, #f4f6fb, #d9dee9);
      transform: translateZ(calc(var(--hd) / 2));
    }

    .face--back {
      background: #b6bdcc;
      transform: rotateY(180deg) translateZ(calc(var(--hd) / 2));
    }

    .face--left,
    .face--right {
      top: 0;
      left: calc((var(--hw) - var(--hd)) / 2);
      width: var(--hd);
      height: var(--hh);
      display: grid;
      place-items: center;
    }

    .face--left {
      background: #aeb5c4;
      transform: rotateY(-90deg) translateZ(calc(var(--hw) / 2));
    }

    .face--right {
      background: #c9cfdb;
      transform: rotateY(90deg) translateZ(calc(var(--hw) / 2));
    }

    .face--top,
    .face--bottom {
      left: 0;
      top: calc((var(--hh) - var(--hd)) / 2);
      width: var(--hw);
      height: var(--hd);
    }

    .face--top {
      background: #fbfcfe;
      transform: rotateX(90deg) translateZ(calc(var(--hh) / 2));
    }

    .face--bottom {
      background: #8f97a8;
      transform: rotateX(-90deg) translateZ(calc(var(--hh) / 2));
    }

    .visor {
      position: absolute;
      left: 12%;
      right: 12%;
      top: 18%;
      height: 50%;
      border-radius: calc(4 * var(--u, 1cqw));
      background: radial-gradient(120% 140% at 50% 0%, #1b2440, #070b16 70%);
      box-shadow: inset 0 calc(0.4 * var(--u, 1cqw)) calc(1 * var(--u, 1cqw)) rgb(0 0 0 / 0.6);
      overflow: hidden;
    }

    .eye {
      position: absolute;
      top: 50%;
      width: calc(3.4 * var(--u, 1cqw));
      height: calc(4.6 * var(--u, 1cqw));
      margin-top: -calc(2.3 * var(--u, 1cqw));
      border-radius: calc(2 * var(--u, 1cqw));
      background: var(--primary-400);
      box-shadow:
        0 0 calc(1.2 * var(--u, 1cqw)) var(--primary-400),
        0 0 calc(3 * var(--u, 1cqw)) var(--primary-500);
      translate: calc(var(--gx, 0) * calc(2.6 * var(--u, 1cqw))) calc(var(--gy, 0) * calc(1.4 * var(--u, 1cqw)));
      animation: bot-blink 5s infinite;
    }

    .eye--left {
      left: 28%;
    }

    .eye--right {
      right: 28%;
    }

    @keyframes bot-blink {
      0%,
      92%,
      100% {
        transform: scaleY(1);
      }
      95% {
        transform: scaleY(0.12);
      }
    }

    .mouth {
      position: absolute;
      left: 50%;
      bottom: 13%;
      width: calc(5 * var(--u, 1cqw));
      height: calc(0.8 * var(--u, 1cqw));
      margin-left: -calc(2.5 * var(--u, 1cqw));
      border-radius: calc(1 * var(--u, 1cqw));
      background: #8f97a8;
    }

    .ear {
      width: calc(7 * var(--u, 1cqw));
      height: calc(7 * var(--u, 1cqw));
      border-radius: 50%;
      background: radial-gradient(circle, var(--primary-400) 0 22%, #6b7385 24% 100%);
      box-shadow: inset 0 0 0 calc(0.5 * var(--u, 1cqw)) #59606f;
    }

    .antenna {
      position: absolute;
      left: 50%;
      top: -calc(6 * var(--u, 1cqw));
      width: calc(0.7 * var(--u, 1cqw));
      height: calc(6 * var(--u, 1cqw));
      margin-left: -calc(0.35 * var(--u, 1cqw));
      background: #9aa2b3;
      border-radius: calc(1 * var(--u, 1cqw));
    }

    .antenna__ball {
      position: absolute;
      left: 50%;
      top: -calc(1.6 * var(--u, 1cqw));
      width: calc(2.6 * var(--u, 1cqw));
      height: calc(2.6 * var(--u, 1cqw));
      margin-left: -calc(1.3 * var(--u, 1cqw));
      border-radius: 50%;
      background: var(--primary-400);
      box-shadow: 0 0 calc(1.6 * var(--u, 1cqw)) var(--primary-400);
    }

    /* ── Body: turns a little with the head ── */
    .bot__body {
      position: relative;
      width: var(--bw);
      height: var(--bh);
      margin: calc(1.4 * var(--u, 1cqw)) auto 0;
      transform-style: preserve-3d;
      transform: rotateY(calc(var(--gx, 0) * 12deg));
    }

    .body {
      position: absolute;
      border-radius: calc(1.4 * var(--u, 1cqw));
    }

    .body--front {
      inset: 0;
      background: linear-gradient(170deg, #e9ecf3, #c8cedb);
      transform: translateZ(calc(var(--bd) / 2));
      display: grid;
      place-items: center;
    }

    .body--left,
    .body--right {
      top: 0;
      left: calc((var(--bw) - var(--bd)) / 2);
      width: var(--bd);
      height: var(--bh);
    }

    .body--left {
      background: #a7aebe;
      transform: rotateY(-90deg) translateZ(calc(var(--bw) / 2));
    }

    .body--right {
      background: #bfc6d3;
      transform: rotateY(90deg) translateZ(calc(var(--bw) / 2));
    }

    .body--top {
      left: 0;
      top: calc((var(--bh) - var(--bd)) / 2);
      width: var(--bw);
      height: var(--bd);
      background: #f1f3f8;
      transform: rotateX(90deg) translateZ(calc(var(--bh) / 2));
    }

    .chest {
      width: calc(5 * var(--u, 1cqw));
      height: calc(2 * var(--u, 1cqw));
      border-radius: calc(1 * var(--u, 1cqw));
      background: #0d1322;
      box-shadow: inset 0 0 0 calc(0.35 * var(--u, 1cqw)) #1f2a46;
      background-image: linear-gradient(to right, var(--primary-400) 0 40%, transparent 40%);
      background-size: 100% calc(0.7 * var(--u, 1cqw));
      background-repeat: no-repeat;
      background-position: calc(0.7 * var(--u, 1cqw)) center;
    }

    .bot__shadow {
      width: calc(22 * var(--u, 1cqw));
      height: calc(3 * var(--u, 1cqw));
      margin: calc(2.6 * var(--u, 1cqw)) auto 0;
      border-radius: 50%;
      background: radial-gradient(closest-side, rgb(0 0 0 / 0.55), transparent);
      animation: bot-shadow 4s ease-in-out infinite;
    }

    @keyframes bot-shadow {
      50% {
        scale: 0.85;
        opacity: 0.7;
      }
    }
  `,
})
export class HeroRobotComponent {}
