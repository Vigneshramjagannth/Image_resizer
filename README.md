# Passport Photo Resizer

A simple web app that resizes photos and signatures for exam and job application forms. It is built with HTML, CSS and JavaScript, and images are processed in your browser without being uploaded to a server.

## Features

- Upload JPG, PNG or WEBP images up to 2 MB
- Passport photo output: 413 × 531 px (35 × 45 mm at 300 DPI)
- Signature output: 413 × 177 px
- Drag and zoom to adjust the image, with a face guide for photos
- Preview the result and download it as a JPG
- Placeholders shown before an image is added

## How to use

1. Open `index.html` in your browser.
2. Choose the **Photo** or **Signature** tab.
3. Click **Upload image** and select a file.
4. Drag and zoom until it is positioned correctly.
5. Click **Download image**.

## Project structure

```
├── index.html   # Page structure
├── style.css    # Styling
├── script.js    # Upload, resize and download logic
└── README.md
```

## Customising

Change the output dimensions in `SIZES` and the file size limit in `MAX`, both at the top of `script.js`. If you change the limit, also update the text in `index.html` and the error message in `script.js`.

Check the photo requirements of your application form before submitting.
