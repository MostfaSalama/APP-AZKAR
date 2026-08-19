const fs = require('fs');
const path = require('path');

const MANIFEST_PATH = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const STRINGS_PATH = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
const GRADLE_PATH = path.join(__dirname, '..', 'android', 'app', 'build.gradle');

function updateManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.log('AndroidManifest.xml not found, skipping');
    return;
  }

  let content = fs.readFileSync(MANIFEST_PATH, 'utf8');

  // Set theme to NoActionBar for fullscreen
  content = content.replace(
    /android:theme="[^"]*"/,
    'android:theme="@style/AppTheme.NoActionBar"'
  );

  fs.writeFileSync(MANIFEST_PATH, content);
  console.log('Updated AndroidManifest.xml');
}

function updateStrings() {
  const dir = path.dirname(STRINGS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const content = `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <string name="app_name">أذكار</string>
  <string name="title_activity_main">أذكار الصباح والمساء</string>
</resources>`;

  fs.writeFileSync(STRINGS_PATH, content);
  console.log('Created strings.xml');
}

function updateGradle() {
  if (!fs.existsSync(GRADLE_PATH)) {
    console.log('build.gradle not found, skipping');
    return;
  }

  let content = fs.readFileSync(GRADLE_PATH, 'utf8');

  // Update compileSdkVersion and targetSdkVersion for modern Android
  content = content.replace(/compileSdkVersion\s+\d+/, 'compileSdkVersion 34');
  content = content.replace(/targetSdkVersion\s+\d+/, 'targetSdkVersion 34');
  content = content.replace(/minSdkVersion\s+\d+/, 'minSdkVersion 22');

  fs.writeFileSync(GRADLE_PATH, content);
  console.log('Updated build.gradle');
}

function createStyles() {
  const stylesDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res', 'values');
  if (!fs.existsSync(stylesDir)) fs.mkdirSync(stylesDir, { recursive: true });

  const stylesPath = path.join(stylesDir, 'styles.xml');
  const content = `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.NoActionBar">
    <item name="colorPrimary">#1A2332</item>
    <item name="colorPrimaryDark">#1A2332</item>
    <item name="colorAccent">#E8B96A</item>
    <item name="android:windowBackground">#1A2332</item>
    <item name="android:statusBarColor">#1A2332</item>
    <item name="android:navigationBarColor">#1A2332</item>
    <item name="android:windowLightStatusBar">false</item>
  </style>
</resources>`;

  fs.writeFileSync(stylesPath, content);
  console.log('Created styles.xml');
}

// Run all updates
updateManifest();
updateStrings();
updateGradle();
createStyles();
console.log('Android configuration updated!');
