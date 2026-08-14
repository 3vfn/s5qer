'use client'

import {
  ChangeEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Shield,
  X,
  ImagePlus,
  Upload,
  ZoomIn,
  RotateCcw,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

import {
  updatePrivacy,
  updateProfile,
} from './actions'

type Props = {
  displayName: string
  avatarUrl: string
  showProfile: boolean
  showActivity: boolean
  showOnLeaderboard: boolean
}

type ImageMeta = {
  naturalWidth: number
  naturalHeight: number
  baseScale: number
}

const presetAvatars = [
  '/avatars/saqr-1.svg',
  '/avatars/saqr-2.svg',
  '/avatars/saqr-3.svg',
]

const CROP_SIZE = 320
const OUTPUT_SIZE = 512

export default function ProfileControls({
  displayName,
  avatarUrl,
  showProfile,
  showActivity,
  showOnLeaderboard,
}: Props) {
  const supabase = createClient()

  const [editing, setEditing] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState(
    presetAvatars.includes(avatarUrl) ? avatarUrl : ''
  )

  const [cropOpen, setCropOpen] = useState(false)
  const [cropPreviewUrl, setCropPreviewUrl] = useState('')
  const [cropZoom, setCropZoom] = useState(1)
  const [cropPosition, setCropPosition] = useState({
    x: 0,
    y: 0,
  })

  const [imageMeta, setImageMeta] = useState<ImageMeta | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [cropSaving, setCropSaving] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cropImageRef = useRef<HTMLImageElement>(null)

  const dragState = useRef<{
    active: boolean
    pointerId: number | null
    startX: number
    startY: number
    startPositionX: number
    startPositionY: number
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startPositionX: 0,
    startPositionY: 0,
  })

  useEffect(() => {
    return () => {
      if (cropPreviewUrl) {
        URL.revokeObjectURL(cropPreviewUrl)
      }
    }
  }, [cropPreviewUrl])

  function resetCrop() {
    setCropZoom(1)
    setCropPosition({
      x: 0,
      y: 0,
    })
  }

  function closeCrop() {
    if (cropSaving) {
      return
    }

    setCropOpen(false)
    setCropZoom(1)
    setCropPosition({
      x: 0,
      y: 0,
    })
    setImageMeta(null)
    setImageLoading(false)

    if (cropPreviewUrl) {
      URL.revokeObjectURL(cropPreviewUrl)
      setCropPreviewUrl('')
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function openCrop(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('اختر ملف صورة صالحًا')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('حجم الصورة يجب ألا يتجاوز 5MB')
      return
    }

    if (cropPreviewUrl) {
      URL.revokeObjectURL(cropPreviewUrl)
    }

    const previewUrl = URL.createObjectURL(file)

    setCropPreviewUrl(previewUrl)
    setCropZoom(1)
    setCropPosition({
      x: 0,
      y: 0,
    })
    setImageMeta(null)
    setCropOpen(true)
    setImageLoading(true)
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    openCrop(file)
  }

  function handleImageLoad() {
    const image = cropImageRef.current

    if (!image) {
      return
    }

    const baseScale = Math.max(
      CROP_SIZE / image.naturalWidth,
      CROP_SIZE / image.naturalHeight
    )

    setImageMeta({
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      baseScale,
    })

    setImageLoading(false)
  }

  function getRenderedDimensions() {
    if (!imageMeta) {
      return {
        width: CROP_SIZE,
        height: CROP_SIZE,
      }
    }

    const scale = imageMeta.baseScale * cropZoom

    return {
      width: imageMeta.naturalWidth * scale,
      height: imageMeta.naturalHeight * scale,
    }
  }

  function clampPosition(x: number, y: number) {
    const { width, height } = getRenderedDimensions()

    const maxX = Math.max(
      0,
      (width - CROP_SIZE) / 2
    )

    const maxY = Math.max(
      0,
      (height - CROP_SIZE) / 2
    )

    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    }
  }

  function handlePointerDown(
    event: PointerEvent<HTMLDivElement>
  ) {
    if (imageLoading || !imageMeta) {
      return
    }

    dragState.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPositionX: cropPosition.x,
      startPositionY: cropPosition.y,
    }

    event.currentTarget.setPointerCapture(
      event.pointerId
    )
  }

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>
  ) {
    const drag = dragState.current

    if (
      !drag.active ||
      drag.pointerId !== event.pointerId
    ) {
      return
    }

    const next = clampPosition(
      drag.startPositionX +
        (event.clientX - drag.startX),
      drag.startPositionY +
        (event.clientY - drag.startY)
    )

    setCropPosition(next)
  }

  function endPointerDrag(
    event: PointerEvent<HTMLDivElement>
  ) {
    const drag = dragState.current

    if (
      !drag.active ||
      drag.pointerId !== event.pointerId
    ) {
      return
    }

    drag.active = false
    drag.pointerId = null

    try {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      )
    } catch {}
  }

  function handleZoomChange(value: number) {
    setCropZoom(value)

    setCropPosition((current) =>
      clampPosition(current.x, current.y)
    )
  }

  async function createCroppedFile() {
    const image = cropImageRef.current

    if (
      !image ||
      !imageMeta ||
      !cropPreviewUrl
    ) {
      throw new Error('الصورة غير جاهزة')
    }

    const scale =
      imageMeta.baseScale * cropZoom

    const imageWidth =
      image.naturalWidth * scale

    const imageHeight =
      image.naturalHeight * scale

    const imageLeft =
      (CROP_SIZE - imageWidth) / 2 +
      cropPosition.x

    const imageTop =
      (CROP_SIZE - imageHeight) / 2 +
      cropPosition.y

    const sourceX = Math.max(
      0,
      (0 - imageLeft) / scale
    )

    const sourceY = Math.max(
      0,
      (0 - imageTop) / scale
    )

    const sourceSize =
      CROP_SIZE / scale

    const safeSourceSize = Math.min(
      sourceSize,
      image.naturalWidth - sourceX,
      image.naturalHeight - sourceY
    )

    const canvas =
      document.createElement('canvas')

    canvas.width = OUTPUT_SIZE
    canvas.height = OUTPUT_SIZE

    const context =
      canvas.getContext('2d')

    if (!context) {
      throw new Error(
        'تعذر إنشاء الصورة'
      )
    }

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'

    context.drawImage(
      image,
      sourceX,
      sourceY,
      safeSourceSize,
      safeSourceSize,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE
    )

    const blob =
      await new Promise<Blob | null>(
        (resolve) =>
          canvas.toBlob(
            resolve,
            'image/jpeg',
            0.92
          )
      )

    if (!blob) {
      throw new Error(
        'تعذر تجهيز الصورة'
      )
    }

    return new File(
      [blob],
      `avatar-${Date.now()}.jpg`,
      {
        type: 'image/jpeg',
        lastModified: Date.now(),
      }
    )
  }

  async function saveCroppedAvatar() {
    setCropSaving(true)

    try {
      const croppedFile =
        await createCroppedFile()

      const {
        data: {
          user,
        },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error(
          'تعذر التحقق من الحساب'
        )
      }

      const filePath =
        `${user.id}/${crypto.randomUUID()}.jpg`

      const {
        error: uploadError,
      } = await supabase.storage
        .from('avatars')
        .upload(
          filePath,
          croppedFile,
          {
            contentType:
              'image/jpeg',
            cacheControl: '3600',
            upsert: false,
          }
        )

      if (uploadError) {
        console.error(
          'AVATAR_UPLOAD_ERROR:',
          uploadError
        )

        throw new Error(
          `تعذر رفع الصورة: ${uploadError.message}`
        )
      }

      const {
        data: {
          publicUrl,
        },
      } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const {
        error: updateError,
      } = await supabase.auth.updateUser({
        data: {
          avatar_url: publicUrl,
        },
      })

      if (updateError) {
        console.error(
          'AVATAR_METADATA_ERROR:',
          updateError
        )

        throw new Error(
          `تعذر حفظ الصورة في الحساب: ${updateError.message}`
        )
      }

      await supabase.auth.refreshSession()

      closeCrop()

      window.location.reload()
    } catch (error) {
      console.error(
        'CROP_AVATAR_ERROR:',
        error
      )

      alert(
        error instanceof Error
          ? error.message
          : 'تعذر حفظ الصورة'
      )

      setCropSaving(false)
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <button
        type="button"
        onClick={() =>
          setEditing((value) => !value)
        }
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
      >
        {editing ? (
          <>
            <X className="size-4" />
            إغلاق التعديل
          </>
        ) : (
          <>
            <Edit3 className="size-4" />
            تعديل الملف والخصوصية
          </>
        )}
      </button>

      {editing && (
        <div className="space-y-4">
          <form
            action={updateProfile}
            className="rounded-2xl border border-border/60 bg-muted/10 p-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Edit3 className="size-5" />
              </div>

              <div>
                <h3 className="font-bold text-foreground">
                  تعديل الاسم
                </h3>

                <p className="text-xs text-muted-foreground">
                  الاسم الظاهر في المنصة
                </p>
              </div>
            </div>

            <label
              htmlFor="displayName"
              className="text-sm font-medium text-foreground"
            >
              اسم العرض
            </label>

            <input
              id="displayName"
              name="displayName"
              defaultValue={displayName}
              maxLength={40}
              required
              className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
            />

            <button
              type="submit"
              className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
            >
              <Check className="size-4" />
              حفظ الاسم
            </button>
          </form>

          <div className="rounded-2xl border border-border/60 bg-muted/10 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <ImagePlus className="size-5" />
              </div>

              <div>
                <h3 className="font-bold text-foreground">
                  صورة الحساب
                </h3>

                <p className="text-xs text-muted-foreground">
                  اختر Avatar جاهزًا أو ارفع صورة من جهازك
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {presetAvatars.map((avatar) => {
                const active =
                  selectedAvatar === avatar

                return (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() =>
                      setSelectedAvatar(
                        avatar
                      )
                    }
                    className={[
                      'relative aspect-square overflow-hidden rounded-2xl border-2 transition-all',
                      active
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-border/60 hover:border-primary/40',
                    ].join(' ')}
                  >
                    <img
                      src={avatar}
                      alt="Avatar جاهز"
                      className="size-full object-cover"
                    />

                    {active && (
                      <span className="absolute bottom-2 left-2 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-4" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <form
              action={updateProfile}
              className="hidden"
            />

            <button
              type="button"
              disabled={!selectedAvatar}
              onClick={async () => {
                if (!selectedAvatar) {
                  return
                }

                const {
                  error,
                } =
                  await supabase.auth.updateUser({
                    data: {
                      avatar_url:
                        selectedAvatar,
                    },
                  })

                if (error) {
                  alert(
                    `تعذر حفظ الصورة: ${error.message}`
                  )
                  return
                }

                await supabase.auth.refreshSession()
                window.location.reload()
              }}
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-50"
            >
              <Check className="size-4" />
              حفظ الصورة الجاهزة
            </button>
          </div>

          <div className="rounded-2xl border border-dashed border-border/70 bg-muted/10 p-5">
            <div className="flex flex-col items-center text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Upload className="size-6" />
              </div>

              <h3 className="mt-3 font-bold text-foreground">
                رفع صورة من جهازك
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                JPG أو PNG أو WEBP أو GIF — حتى 5MB
              </p>

              <label className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-background/50 px-4 text-sm font-semibold text-foreground hover:bg-muted/50">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  required
                  onChange={handleFileChange}
                  className="sr-only"
                />

                اختيار صورة
              </label>
            </div>
          </div>

          <form
            action={updatePrivacy}
            className="rounded-2xl border border-border/60 bg-muted/10 p-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Shield className="size-5" />
              </div>

              <div>
                <h3 className="font-bold text-foreground">
                  الخصوصية
                </h3>

                <p className="text-xs text-muted-foreground">
                  تتحكم بما يراه المستخدمون الآخرون
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/30">
              <input
                type="checkbox"
                name="showProfile"
                defaultChecked={
                  showProfile
                }
                className="size-4 accent-primary"
              />

              <span className="flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Eye className="size-4" />
                  إظهار ملفي
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/30">
              <input
                type="checkbox"
                name="showActivity"
                defaultChecked={
                  showActivity
                }
                className="size-4 accent-primary"
              />

              <span className="flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Eye className="size-4" />
                  إظهار نشاطي ومشاركاتي
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/30">
              <input
                type="checkbox"
                name="showOnLeaderboard"
                defaultChecked={
                  showOnLeaderboard
                }
                className="size-4 accent-primary"
              />

              <span className="flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  {showOnLeaderboard ? (
                    <Eye className="size-4" />
                  ) : (
                    <EyeOff className="size-4" />
                  )}

                  الظهور في لوحة المتصدرين
                </span>
              </span>
            </label>

            <button
              type="submit"
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
            >
              <Check className="size-4" />
              حفظ الخصوصية
            </button>
          </form>
        </div>
      )}

      {cropOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-border/60 bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 p-5">
              <div>
                <h3 className="font-display text-xl font-black text-foreground">
                  ضبط صورة الحساب
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  حرّك الصورة وحدد الجزء الذي سيظهر داخل الدائرة.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCrop}
                disabled={cropSaving}
                className="flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted/50 disabled:opacity-50"
                aria-label="إغلاق"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5">
              <div
                className="relative mx-auto overflow-hidden rounded-3xl bg-black/20 select-none touch-none"
                style={{
                  width: CROP_SIZE,
                  height: CROP_SIZE,
                }}
                onPointerDown={
                  handlePointerDown
                }
                onPointerMove={
                  handlePointerMove
                }
                onPointerUp={
                  endPointerDrag
                }
                onPointerCancel={
                  endPointerDrag
                }
              >
                {cropPreviewUrl && (
                  <img
                    ref={cropImageRef}
                    src={cropPreviewUrl}
                    alt="معاينة"
                    onLoad={handleImageLoad}
                    draggable={false}
                    className="pointer-events-none absolute left-1/2 top-1/2 max-w-none will-change-transform"
                    style={{
                      width: imageMeta
                        ? getRenderedDimensions()
                            .width
                        : 'auto',

                      height: imageMeta
                        ? getRenderedDimensions()
                            .height
                        : 'auto',

                      transform:
                        `translate(-50%, -50%) translate(${cropPosition.x}px, ${cropPosition.y}px)`,
                    }}
                  />
                )}

                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-0 bg-black/45" />

                  <div
                    className="absolute left-1/2 top-1/2 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                    style={{
                      width:
                        CROP_SIZE - 32,
                      height:
                        CROP_SIZE - 32,
                      transform:
                        'translate(-50%, -50%)',
                    }}
                  />

                  <div
                    className="absolute left-1/2 top-1/2 rounded-full border border-white/50"
                    style={{
                      width:
                        CROP_SIZE - 48,
                      height:
                        CROP_SIZE - 48,
                      transform:
                        'translate(-50%, -50%)',
                    }}
                  />
                </div>

                {imageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="rounded-xl bg-background/80 px-4 py-2 text-sm font-semibold text-foreground">
                      تجهيز الصورة...
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-2xl border border-border/60 bg-muted/20 p-4">
                <div className="flex items-center gap-3">
                  <ZoomIn className="size-4 text-primary" />

                  <div className="flex-1">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        التكبير
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {Math.round(
                          cropZoom * 100
                        )}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.01"
                      value={cropZoom}
                      onChange={(event) =>
                        handleZoomChange(
                          Number(
                            event.target.value
                          )
                        )
                      }
                      className="w-full accent-primary"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={resetCrop}
                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted/50"
                    aria-label="إعادة ضبط"
                  >
                    <RotateCcw className="size-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                اسحب الصورة داخل الدائرة للوصول إلى أفضل موضع.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={closeCrop}
                  disabled={cropSaving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50 disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="button"
                  onClick={saveCroppedAvatar}
                  disabled={
                    cropSaving ||
                    imageLoading ||
                    !imageMeta
                  }
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Check className="size-4" />

                  {cropSaving
                    ? 'جارٍ الرفع...'
                    : 'حفظ الصورة'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
