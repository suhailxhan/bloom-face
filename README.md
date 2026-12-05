<div align="center">

# 🌸 Bloom Face

**Turn your face into living art: lilies, vinyl, thread, stardust, neon and liquid chrome.**

<img src="assets/preview.gif" width="270" alt="A demo portrait shown in six animated styles">

<sub>Preview uses a drawn demo portrait</sub>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Canvas](https://img.shields.io/badge/Canvas%20%2B%20WebGL-rendering-5C3EE8)
![MediaPipe](https://img.shields.io/badge/MediaPipe-hand%20gestures-0097A7)

**Developed by [Suhail Khan](https://github.com/suhailxhan)**

### [🌐 Try it with your own photo](https://suhailxhan.github.io/bloom-face/)

</div>

---

## 🎨 Seven ways to see yourself
| # | Look | What happens |
|---|---|---|
| 1 | **Lily Bloom** | Thousands of tiny lilies form your face, framed by large Stargazer lilies |
| 2 | **Vinyl Soul** | Your face in the grooves of a spinning record that moves to your music |
| 3 | **Thread Portrait** | One thread winds between 260 pins until your face appears |
| 4 | **Stardust** | Glowing particles that scatter and pull back together |
| 5 | **Neon Sign** | Glowing tubes trace your face and flicker |
| 6 | **Liquid Chrome** | Molten metal that ripples when you touch it |
| 7 | **Live Mirror** | Your webcam in any of the six looks, controlled by your hand |

Five colours: Stargazer, Blue, Orchid, Sunset and Natural. QHD (1440 × 2560) vertical output.

**Private:** photos and camera frames are processed in your browser and are never uploaded.

## 📸 Use your own photo
1. Click **Upload photo**, or drag an image onto the page.
2. Drag and zoom until your face sits inside the oval.
3. Click **Bloom it**.

**Best results:** a sharp front-facing photo, soft light on your face and a plain background.

## ✋ Live Mirror gestures
| Gesture | Action |
|---|---|
| Move your index finger | Interact with the look |
| Pinch | Burst, gust or ripple |
| Swipe an open hand | Next or previous look |
| Hold a V sign | Next colour |

Gestures need an internet connection, because the hand tracking model (MediaPipe) is downloaded when the camera starts.

## 🎮 Controls
| Action | Mouse / touch | Key |
|---|---|---|
| Choose a look | Top buttons | `1`–`6`, arrows |
| Live Mirror | Button | `7` or `L` |
| Upload photo | Button or drag and drop | `U` |
| Change colour | Button | `S` |
| Add music for Vinyl Soul | Button | |
| Replay | Button | `R` |
| Record / stop | Button | `C` |
| Burst | Click or tap | `W` |
| Hide buttons | | `H` |

## 🚀 Run locally
```bash
git clone https://github.com/suhailxhan/bloom-face.git
```
Open the folder and double-click `index.html`. No install or build step.

In VS Code you can also install **Live Server**, right-click `index.html` and choose **Open with Live Server**.

## 📁 Project structure
```text
bloom-face/
├── index.html
├── styles.css
├── core.js          # photo enhancement and colours
├── looks.js         # the six looks
├── app.js           # upload, camera, gestures, music, recording
├── assets/preview.gif
└── README.md
```

---
<div align="center">Developed by <b>Suhail Khan</b></div>
