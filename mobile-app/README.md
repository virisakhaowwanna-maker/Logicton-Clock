# Logicton Clock — Mobile App

แอป Logicton Clock ที่ wrap ด้วย [Capacitor](https://capacitorjs.com) เพื่อ build เป็น Android APK / iOS IPA

โค้ดหน้าเว็บเดิม (React + JSX + Babel-standalone) อยู่ใน `www/` — รันใน WebView พร้อม React/Babel ที่ vendor ไว้ใน `www/vendor/` ทำให้ทำงานได้ทันทีโดยไม่ต้องต่อเน็ต

---

## 📂 โครงสร้างโปรเจกต์

```
mobile-app/
├── www/                    # web app (รันใน WebView)
│   ├── index.html          # เปลี่ยนจาก "Logicton Clock.html" — มี viewport+splash+safe-area
│   ├── styles.css          # CSS เดิม
│   ├── *.jsx               # โค้ด React เดิม (app, alarms, drive, settings, ฯลฯ)
│   └── vendor/             # React, ReactDOM, Babel-standalone (offline)
├── android/                # Android native project (สร้างโดย Capacitor)
├── scripts/copy-vendor.js  # คัดลอก React/Babel จาก node_modules → www/vendor
├── capacitor.config.json   # config Capacitor
└── package.json
```

---

## ✅ สิ่งที่ต้องติดตั้งก่อน build APK

ตอนนี้เครื่องคุณมี:
- ✅ Node.js v20.19.0 — พร้อมใช้
- ✅ npm 11.14.1 — พร้อมใช้
- ⚠️ **Java JDK 1.8** — ต้องเป็น **JDK 17 ขึ้นไป** สำหรับ Capacitor 6
- ❌ **Android Studio** — ยังไม่ได้ติดตั้ง

### ติดตั้ง JDK 17
ดาวน์โหลด [Temurin JDK 17](https://adoptium.net/temurin/releases/?version=17) แล้วติดตั้ง
หลังติดตั้ง ตั้ง `JAVA_HOME` ใน PowerShell:

```powershell
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot", "User")
```

ปิดเทอร์มินัลแล้วเปิดใหม่ ตรวจสอบด้วย `java -version` ต้องขึ้น `17.x.x`

### ติดตั้ง Android Studio
ดาวน์โหลด [Android Studio](https://developer.android.com/studio) แล้วเปิดครั้งแรกให้มันโหลด SDK เอง (จะใช้เวลา ~10-15 นาที)
หลังโหลดเสร็จ ตั้ง `ANDROID_HOME` (โดยปกติคือ `C:\Users\polyy\AppData\Local\Android\Sdk`):

```powershell
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
```

---

## 🚀 คำสั่งสำคัญ

ทุกคำสั่งให้รันใน `mobile-app/`

### Preview แบบเว็บบนเครื่อง (ไม่ต้องมี Android)
```bash
npx http-server www -p 8080 -c-1
```
เปิด `http://localhost:8080` — ใช้ DevTools Mobile View ดูได้

### Sync www → android (รันหลังแก้ไฟล์ใน www/)
```bash
npm run sync
```

### เปิด Android Studio
```bash
npm run android
```
จากนั้นใน Android Studio: กดปุ่ม **Run ▶** หรือ **Build → Build Bundle(s) / APK(s) → Build APK(s)**

### Build APK โดยไม่เปิด Android Studio (ใช้ Gradle ตรงๆ)
```bash
npm run android:build
```
APK จะอยู่ที่:
`android/app/build/outputs/apk/debug/app-debug.apk`

### ติดตั้งและรันบนมือถือที่ต่อ USB
1. เปิด Developer Options + USB debugging บนมือถือ
2. ต่อ USB เข้ามา ยอม `Allow USB debugging`
3. ```bash
   npm run android:run
   ```

---

## 🎨 ปรับแต่ง

### เปลี่ยนชื่อแอป
แก้ `"appName"` ใน `capacitor.config.json` แล้วรัน `npm run sync`

### เปลี่ยนไอคอน
ตอนนี้เป็น **"L"** สีเขียวบนพื้นดำ (vector ใน `android/app/src/main/res/drawable/ic_launcher_foreground.xml`)
อยากใช้ไอคอน PNG เอง: วาง PNG ขนาด 1024x1024 ลงใน `resources/icon.png` แล้วติดตั้ง:
```bash
npm install -g @capacitor/assets
npx @capacitor/assets generate --android
```

### เปลี่ยน Splash Screen
แก้สีพื้นใน `android/app/src/main/res/values/ic_launcher_background.xml` (ตอนนี้คือ `#0d1410`)
อยากใส่รูป splash เอง: ใช้ `@capacitor/assets` แบบเดียวกับไอคอน — วาง `resources/splash.png` ขนาด 2732x2732

---

## 📦 Build สำหรับ Play Store (release)

1. สร้าง keystore (ทำครั้งเดียว เก็บไว้ดีๆ):
   ```bash
   keytool -genkey -v -keystore logiton-release.keystore -alias logiton -keyalg RSA -keysize 2048 -validity 10000
   ```
2. แก้ `android/app/build.gradle` ส่วน `signingConfigs`
3. รัน:
   ```bash
   cd android && gradlew.bat bundleRelease
   ```
4. AAB จะอยู่ที่ `android/app/build/outputs/bundle/release/app-release.aab` — อัปโหลดเข้า Play Console

---

## 🐛 Troubleshooting

**"SDK location not found"** → ตั้ง `ANDROID_HOME` ตามขั้นข้างบน หรือสร้าง `android/local.properties`:
```
sdk.dir=C\:\\Users\\polyy\\AppData\\Local\\Android\\Sdk
```

**"Unsupported class file major version 65"** → JDK ต่ำเกินไป ต้องใช้ 17+

**`com.google.common.base.VerifyException` ใน `MsDosDateTimeUtils.packDate`** → Bug ของ Android Gradle Plugin เมื่อรันบน Windows ที่ locale ไทย: AGP ใช้ `Calendar.getInstance()` ซึ่งใน th_TH คืน BuddhistCalendar (ปี = 2569 พ.ศ.) แต่ ZIP รับได้ถึงปี 2107 เท่านั้น แก้ได้ด้วยการเพิ่ม `-Duser.country=US -Duser.language=en` ใน `android/gradle.properties` (ใส่ไว้แล้วในโปรเจกต์นี้)

**หน้าจอขาวค้าง** → อาจโหลด vendor scripts ไม่เสร็จ ลองรัน `npm run vendor` ใหม่แล้ว `npm run sync`

**Fonts ดูแปลก** → ไฟล์ index.html ยังโหลด Google Fonts จาก CDN ต้องมีเน็ตช่วงแรก ถ้าจะ offline เต็มรูปแบบ ดาวน์โหลด woff2 มาไว้ใน `www/fonts/` แล้วแก้ `index.html`

---

## 🍎 iOS

iOS build ต้องใช้ Mac + Xcode เท่านั้น ไม่สามารถ build จาก Windows ได้
ถ้ามี Mac:
```bash
npm install @capacitor/ios
npx cap add ios
npm run ios
```
