<div align="center">

<img src="assets/banner.svg" width="100%" alt="Bloom Face">

**Upload a photo or a short video and watch your face turn into living art.**

<img src="assets/preview.gif" width="270" alt="A demo portrait changing between eight looks">

<sub>Preview uses a drawn demo portrait</sub>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![WebGL](https://img.shields.io/badge/Canvas%20%2B%20WebGL-rendering-5C3EE8)
![MediaPipe](https://img.shields.io/badge/MediaPipe-hand%20gestures-0097A7)

**Developed by [Suhail Khan](https://github.com/suhailxhan)**

### [🌐 Try it with your own face](https://suhailxhan.github.io/bloom-face/)

</div>

<img src="assets/divider.svg" width="100%" alt="">

## 🎨 Eight looks
| # | Look | What happens |
|---|---|---|
| 1 | 🌸 **Lily Bloom** | Thousands of tiny lilies form your face, framed by Stargazer lilies |
| 2 | ⌨️ **Living ASCII** | Characters rain down and settle into your portrait |
| 3 | 🎆 **Fireworks** | Rockets climb and burst, and the sparks settle into your face. Click to launch more |
| 4 | 💿 **Vinyl Soul** | Your face in the grooves of a record that moves to the music |
| 5 | 🧵 **Thread Portrait** | One thread winds between pins until your face appears |
| 6 | ✨ **Stardust** | Particles that scatter and pull back together |
| 7 | ⚡ **Neon Sign** | Glowing tubes trace your face |
| 8 | 💧 **Liquid Chrome** | Molten metal that ripples |

## ✨ Features
- **Follows your cursor:** 3D parallax and a liquid push on every look
- **Video upload:** a short clip, such as a blink or a smile, loops inside any look
- **Live Mirror:** your webcam in real time, with hand gestures
- Shatter transition between looks, and an Auto show mode
- **Soundtrack:** a built-in loop made in code, your own song if you add one, and a mute button
- **Seven colours,** including **Terminal** (green on black) and **Black** for a true terminal ASCII look
- QHD (1440 × 2560) screenshots and 1080 × 1920 video recording with sound
- **Smooth:** draws only as many pixels as your screen shows
- **Private:** photos, videos and camera frames stay in your browser

<img src="assets/divider.svg" width="100%" alt="">

## 📋 Requirements
| Item | Needed for |
|---|---|
| Chrome or Edge (recent) | Running the app |
| Python 3 (optional) | Local server used by `setup.bat` |
| VS Code (optional) | Editing and running from the editor |
| Webcam (optional) | Live Mirror |
| Internet (optional) | Hand gestures and web fonts |

There are no packages to install and no build step.

## ⚡ Quick setup (Windows)
```powershell
git clone https://github.com/suhailxhan/bloom-face.git
cd bloom-face
.\setup.bat
```
`setup.bat` opens the project in VS Code (if installed), starts a local server and opens the app at `http://localhost:8000`.

## 🛠️ VS Code setup
1. **File → Open Folder** and choose `bloom-face`.
2. Press `Ctrl + Shift + B` to run.
3. Or install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

## 💻 Linux / macOS
```bash
git clone https://github.com/suhailxhan/bloom-face.git
cd bloom-face
python3 -m http.server 8000 --bind 127.0.0.1
```
Open `http://localhost:8000`.

<img src="assets/divider.svg" width="100%" alt="">

## 📸 Use your own face
1. Click **Photo / video**, or drag a file onto the page.
2. Drag and zoom until your face sits inside the square.
3. Click **Bring it to life**.

**Photos:** front-facing, sharp, soft light and a plain background.
**Videos:** about 2 seconds with the camera and head still, so that only your expression moves. The first 4 seconds are used. MP4 (H.264) or WebM work best.

## 🎵 Music
- The built-in loop starts with your **first click or key press**. Browsers do not allow sound before that.
- Click **Add music** to play your own MP3 or M4A instead.
- Click **Mute** or press `M` to silence it. A muted recording has no sound.
- Only post recordings with songs you have the right to use.

## ⌨️ Terminal style
Press `2` for Living ASCII, then press `S` until the colour reads **Terminal** or **Black**.

## ✋ Live Mirror gestures
| Gesture | Action |
|---|---|
| Move your index finger | Move the picture |
| Pinch | Burst, gust or ripple |
| Swipe an open hand | Next or previous look |
| Hold a V sign | Next colour |

## 🎮 Controls
| Key | Action | Key | Action |
|---|---|---|---|
| `1`–`8` | Choose a look | `C` | Record / stop |
| `←` `→` | Previous / next look | `R` | Replay |
| `L` | Live Mirror | `W` | Burst |
| `U` | Upload | `A` | Auto show |
| `S` | Next colour | `H` | Hide buttons |
| `M` | Mute / unmute | | |

## 📁 Project structure
```text
bloom-face/
├── index.html
├── styles.css
├── core.js          # photo enhancement and colours
├── looks.js         # six of the looks
├── ascii.js         # Living ASCII
├── fireworks.js     # Fireworks
├── music.js         # soundtrack and mute
├── fx.js            # cursor motion and shatter transition
├── app.js           # upload, video, camera, gestures, recording
├── assets/          # banner, divider, preview
├── .vscode/         # run task
├── setup.bat
└── README.md
```

## 🩹 Troubleshooting
| Problem | Fix |
|---|---|
| Camera does not open | Run through `setup.bat`, allow camera access and close other camera apps |
| Video does not open | Convert it to MP4 (H.264); some phone formats are not supported by browsers |
| It lags | Close other tabs, plug in your laptop and turn on hardware acceleration in the browser |
| No sound | Click once on the page, check **Mute** and your system volume |
| Port 8000 is busy | Change `8000` in `setup.bat` |

<img src="assets/divider.svg" width="100%" alt="">

<div align="center">Developed by <b>Suhail Khan</b></div>
