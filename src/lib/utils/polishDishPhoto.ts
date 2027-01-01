export async function polishDishPhoto(file: File): Promise<Blob> {
  // 1. Optional: If you add NEXT_PUBLIC_REMOVE_BG_KEY in .env.local / Vercel,
  // it removes the background completely using remove.bg API
  const removeBgKey = process.env.NEXT_PUBLIC_REMOVE_BG_KEY
  if (removeBgKey) {
    try {
      const formData = new FormData()
      formData.append('image_file', file)
      formData.append('size', 'auto')

      const res = await fetch('https://remove.bg', {
        method: 'POST',
        headers: { 'X-Api-Key': removeBgKey },
        body: formData,
      })

      if (res.ok) {
        const bgRemovedBlob = await res.blob()
        return await enhanceOnCanvas(bgRemovedBlob, true)
      }
    } catch (err) {
      console.warn('Background API skipped, falling back to local studio polish:', err)
    }
  }

  // 2. Built-in Zero-Cost Studio Polish & Edge Clutter Vignette
  return await enhanceOnCanvas(file, false)
}

function enhanceOnCanvas(source: Blob, hasTransparentBg: boolean): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(source)

    img.onload = () => {
      URL.revokeObjectURL(url)

      // Resize to max 1000px width for fast mobile upload
      const maxWidth = 1000
      const scale = img.width > maxWidth ? maxWidth / img.width : 1
      const width = Math.round(img.width * scale)
      const height = Math.round(img.height * scale)

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas unavailable'))

      // If background was removed, place dish on a sleek dark slate studio backdrop
      if (hasTransparentBg) {
        const bgGrad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          width * 0.1,
          width / 2,
          height / 2,
          width * 0.7
        )
        bgGrad.addColorStop(0, '#1e293b')
        bgGrad.addColorStop(1, '#020617')
        ctx.fillStyle = bgGrad
        ctx.fillRect(0, 0, width, height)
      }

      // Apply restaurant food-photography color & lighting polish
      ctx.filter = 'contrast(1.12) saturate(1.18) brightness(1.04)'
      ctx.drawImage(img, 0, 0, width, height)
      ctx.filter = 'none'

      // Darken messy kitchen edges so the center plate pops like a studio photo
      if (!hasTransparentBg) {
        const vignette = ctx.createRadialGradient(
          width / 2,
          height / 2,
          width * 0.28,
          width / 2,
          height / 2,
          width * 0.65
        )
        vignette.addColorStop(0, 'rgba(2, 6, 23, 0)')
        vignette.addColorStop(1, 'rgba(2, 6, 23, 0.72)')
        ctx.fillStyle = vignette
        ctx.fillRect(0, 0, width, height)
      }

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Failed to export polished image'))
        },
        'image/jpeg',
        0.9
      )
    }

    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = url
  })
}
