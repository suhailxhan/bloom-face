<div align="center">

<img src="assets/banner.svg" width="100%" alt="Bloom Face">

**Upload a photo or a short video and watch your face turn into living art.**

<img src="assets/preview.gif" width="270" alt="A demo portrait changing between seven looks">

<sub>Preview uses a drawn demo portrait</sub>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![WebGL](https://img.shields.io/badge/Canvas%20%2B%20WebGL-rendering-5C3EE8)
![MediaPipe](https://img.shields.io/badge/MediaPipe-hand%20gestures-0097A7)

**Developed by [Suhail Khan](https://github.com/suhailxhan)**

### [🌐 Try it with your own face](https://suhailxhan.github.io/bloom-face/)

</div>

<img src="assets/divider.svg" width="100%" alt="">

## 🎨 Seven looks
| # | Look | What happens |
|---|---|---|
| 1 | 🌸 **Lily Bloom** | Thousands of tiny lilies form your face, framed by Stargazer lilies |
| 2 | ⌨️ **Living ASCII** | Characters rain down and settle into your portrait |
| 3 | 💿 **Vinyl Soul** | Your face in the grooves of a record that moves to your music |
| 4 | 🧵 **Thread Portrait** | One thread winds between pins until your face appears |
| 5 | ✨ **Stardust** | Particles that scatter and pull back together |
| 6 | ⚡ **Neon Sign** | Glowing tubes trace your face |
| 7 | 💧 **Liquid Chrome** | Molten metal that ripples |

## ✨ Features
- **Follows your cursor:** 3D parallax and a liquid push on every look
- **Video upload:** a short clip, such as a blink or a smile, loops inside any look
- **Live Mirror:** your webcam in real time, with hand gestures
- Shatter transition between looks, and an Auto show mode
- Five colours, QHD (1440 × 2560) vertical output, recording and screenshots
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
2. Drag and zoom until your face sits inside the oval.
3. Click **Bring it to life**.

**Photos:** front-facing, sharp, soft light and a plain background.
**Videos:** about 2 seconds with the camera and head still, so that only your expression moves. The first 4 seconds are used. MP4 (H.264) or WebM work best.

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
| `1`–`7` | Choose a look | `C` | Record / stop |
| `←` `→` | Previous / next look | `R` | Replay |
| `L` | Live Mirror | `W` | Burst |
| `U` | Upload | `A` | Auto show |
| `S` | Next colour | `H` | Hide buttons |

## 📁 Project structure
```text
bloom-face/
├── index.html
├── styles.css
├── core.js          # photo enhancement and colours
├── looks.js         # six of the looks
├── ascii.js         # Living ASCII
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
| It lags | Close other tabs; try Neon Sign or Vinyl Soul |
| Port 8000 is busy | Change `8000` in `setup.bat` |

<img src="assets/divider.svg" width="100%" alt="">

<div align="center">Developed by <b>Suhail Khan</b></div>
