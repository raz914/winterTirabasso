# 3D Product Viewer Usage Example

## How to use the 3D Product Viewer

The 3D Product Viewer is now integrated into the ProductSidePanel. When the panel type is "3d product", it will display an interactive 3D model instead of a static image.

## Setting a 3D Model URL

You can set the 3D model URL using the `set3DModelUrl` function:

```typescript
import { set3DModelUrl } from './components/virtual-tour/ProductSidePanel'

// Set your GLB model URL
set3DModelUrl('https://your-domain.com/path/to/your-model.glb')

// Or use a local file
set3DModelUrl('/models/your-model.glb')
```

## Supported Model Formats

- `.glb` (recommended) - Binary glTF format
- `.gltf` - JSON glTF format with external assets

## Features

- **Async Loading**: Models load asynchronously with progress indication
- **Progress Bar**: Shows loading progress with percentage
- **Auto-rotation**: Models rotate automatically for better presentation
- **Interactive Controls**: 
  - Mouse drag to rotate
  - Mouse wheel to zoom
  - Touch support on mobile devices
- **Auto-scaling**: Models are automatically scaled and centered
- **Error Handling**: Shows error messages if model fails to load
- **Responsive Design**: Adapts to different screen sizes

## Example GLB Model URLs

You can test with these free sample models:

```typescript
// Example 1: Simple product model
set3DModelUrl('https://cdn.glitch.global/36cb8393-65c6-408d-a538-055ada20431b/Sneaker.glb')

// Example 2: Furniture model  
set3DModelUrl('https://cdn.glitch.global/341720a2-41eb-4840-a6d8-42d0e3b13a2d/chair.glb')

// Example 3: Electronics model
set3DModelUrl('https://cdn.glitch.global/341720a2-41eb-4840-a6d8-42d0e3b13a2d/smartphone.glb')
```

## Usage in Code

```typescript
// In your component or page
import { set3DModelUrl } from './components/virtual-tour/ProductSidePanel'

// Set the model URL when needed
useEffect(() => {
  set3DModelUrl('YOUR_GLB_MODEL_URL_HERE')
}, [])

// Then open the side panel with type "3d product"
// The 3D viewer will automatically load and display your model
```

## Performance Tips

1. **Model Size**: Keep GLB files under 10MB for better loading performance
2. **Optimization**: Use tools like glTF-Pipeline to optimize models
3. **Textures**: Compress textures to reduce file size
4. **Geometry**: Reduce polygon count for complex models

## Troubleshooting

- **Model not loading**: Check console for errors and verify URL accessibility
- **Model too small/large**: The auto-scaling should handle this, but you can adjust in the component
- **Performance issues**: Try optimizing the model or reducing texture resolution 