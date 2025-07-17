# GBA.js Integration Guide

## Overview
GBA.js is a complete JavaScript Game Boy Advance emulator that runs in web browsers. It provides a full GameBoyAdvance constructor with all necessary methods for emulation.

## Files Structure
```
gbajs/
├── js/                 # Core emulator JavaScript files
│   ├── util.js        # Utility functions
│   ├── core.js        # Core emulation functionality
│   ├── arm.js         # ARM processor emulation
│   ├── thumb.js       # Thumb instruction set
│   ├── mmu.js         # Memory management
│   ├── io.js          # Input/output handling
│   ├── audio.js       # Sound emulation
│   ├── video.js       # Video rendering
│   ├── video/         # Video rendering modules
│   ├── irq.js         # Interrupt handling
│   ├── keypad.js      # Input handling
│   ├── sio.js         # Serial I/O
│   ├── savedata.js    # Save game handling
│   ├── gpio.js        # GPIO functionality
│   └── gba.js         # Main emulator class
├── resources/
│   ├── bios.bin       # GBA BIOS file (required)
│   └── xhr.js         # XHR utilities
├── index.html         # Full emulator demo
└── integration-example.html  # Simple integration example
```

## Required Files
To integrate GBA.js into your project, you need to include these JavaScript files in order:

```html
<script src="js/util.js"></script>
<script src="js/core.js"></script>
<script src="js/arm.js"></script>
<script src="js/thumb.js"></script>
<script src="js/mmu.js"></script>
<script src="js/io.js"></script>
<script src="js/audio.js"></script>
<script src="js/video.js"></script>
<script src="js/video/proxy.js"></script>
<script src="js/video/software.js"></script>
<script src="js/irq.js"></script>
<script src="js/keypad.js"></script>
<script src="js/sio.js"></script>
<script src="js/savedata.js"></script>
<script src="js/gpio.js"></script>
<script src="js/gba.js"></script>
<script src="resources/xhr.js"></script>
```

## API Reference

### GameBoyAdvance Constructor
```javascript
var gba = new GameBoyAdvance();
```

### Key Methods

#### Canvas Setup
```javascript
gba.setCanvas(canvas);  // Set HTML5 canvas element for rendering
```

#### BIOS Loading
```javascript
gba.setBios(biosArrayBuffer);  // Load BIOS (required)
```

#### ROM Loading
```javascript
// Method 1: Direct ROM data
gba.setRom(romArrayBuffer);  // Returns true if successful

// Method 2: From file input
gba.loadRomFromFile(file, function(result) {
    if (result) {
        // ROM loaded successfully
    }
});
```

#### Emulation Control
```javascript
gba.runStable();    // Start/resume emulation
gba.pause();        // Pause emulation
gba.reset();        // Reset emulator state
gba.hasRom();       // Check if ROM is loaded
```

#### Error Handling
```javascript
gba.setLogger(function(level, error) {
    console.log('Error:', error);
    gba.pause();
});
```

#### Properties
```javascript
gba.keypad.eatInput = true;  // Prevent default key handling
gba.logLevel = gba.LOG_ERROR;  // Set logging level
```

## Basic Integration Example

```javascript
// Initialize emulator
var gba = new GameBoyAdvance();
gba.keypad.eatInput = true;

// Set up canvas
var canvas = document.getElementById('screen');
gba.setCanvas(canvas);

// Load BIOS
var xhr = new XMLHttpRequest();
xhr.open('GET', 'resources/bios.bin', true);
xhr.responseType = 'arraybuffer';
xhr.onload = function() {
    gba.setBios(xhr.response);
};
xhr.send();

// Load ROM from file input
document.getElementById('romFile').addEventListener('change', function(e) {
    var file = e.target.files[0];
    if (file) {
        gba.loadRomFromFile(file, function(result) {
            if (result) {
                gba.runStable();  // Start the game
            }
        });
    }
});
```

## Important Notes

1. **BIOS Required**: You must load a GBA BIOS file before running games
2. **Canvas Size**: Default canvas should be 240x160 pixels
3. **File Protocol**: Must be served over HTTP/HTTPS, not file:// protocol
4. **Browser Support**: Works in modern browsers (Chrome, Firefox, Safari, Edge)
5. **ROM Loading**: Only supports .gba ROM files
6. **Save Data**: Automatically handles save game data storage

## Controls
The emulator automatically handles keyboard input for GBA controls:
- Arrow keys: D-pad
- Z: A button
- X: B button
- A: L button
- S: R button
- Enter: Start
- Backspace: Select

## License
GBA.js is released under a permissive 2-clause BSD license.