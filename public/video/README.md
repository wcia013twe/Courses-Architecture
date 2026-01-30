# Landing Page Video Background

## Video Specifications

Place your B-roll video file here as: `landing-broll.mp4`

### Recommended Specs:
- **Format**: MP4 (H.264 codec)
- **Resolution**: 1920x1080 (Full HD) minimum
- **Aspect Ratio**: 16:9 or wider
- **Duration**: 10-30 seconds (will loop automatically)
- **File Size**: Under 10MB for optimal loading
- **Frame Rate**: 24fps or 30fps
- **Content**: Housing, community, transformation, construction, people

### Optimization Tips:
1. **Compress your video** using tools like HandBrake or FFmpeg
2. **Use dark/muted footage** - the design adds dark overlays for text legibility
3. **Avoid fast motion** - smooth, cinematic B-roll works best
4. **Test on mobile** - video will be dimmed to 40% opacity for performance

### FFmpeg Compression Example:
```bash
ffmpeg -i input.mp4 -vcodec h264 -acodec aac -crf 28 -preset slow -vf scale=1920:1080 landing-broll.mp4
```

### Fallback Behavior:
If no video is found, the page displays a dark gradient background automatically.
No broken video player or errors will show to users.
