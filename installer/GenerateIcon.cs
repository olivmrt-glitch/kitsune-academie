using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public class IconGenerator
{
    private static Bitmap RenderFoxBitmap(int size)
    {
        Bitmap bmp = new Bitmap(size, size, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.Clear(Color.Transparent);

            float s = size / 256f;

            // 1. Fond badge arrondi style app moderne
            using (GraphicsPath bgPath = RoundedRect(new RectangleF(10 * s, 10 * s, 236 * s, 236 * s), 54 * s))
            using (LinearGradientBrush bgBrush = new LinearGradientBrush(
                new PointF(0, 0),
                new PointF(size, size),
                Color.FromArgb(255, 255, 247, 237),
                Color.FromArgb(255, 254, 215, 170)))
            {
                g.FillPath(bgBrush, bgPath);
                using (Pen borderPen = new Pen(Color.FromArgb(255, 249, 115, 22), Math.Max(1.5f, 8 * s)))
                {
                    g.DrawPath(borderPen, bgPath);
                }
            }

            // 2. Oreilles du renard (gauche & droite)
            PointF[] leftEar = new PointF[] {
                new PointF(44 * s, 40 * s),
                new PointF(106 * s, 76 * s),
                new PointF(56 * s, 132 * s)
            };
            PointF[] rightEar = new PointF[] {
                new PointF(212 * s, 40 * s),
                new PointF(150 * s, 76 * s),
                new PointF(200 * s, 132 * s)
            };
            using (SolidBrush earBrush = new SolidBrush(Color.FromArgb(255, 234, 88, 12)))
            {
                g.FillPolygon(earBrush, leftEar);
                g.FillPolygon(earBrush, rightEar);
            }

            // Intérieur crème des oreilles
            PointF[] leftInner = new PointF[] {
                new PointF(56 * s, 56 * s),
                new PointF(94 * s, 80 * s),
                new PointF(66 * s, 114 * s)
            };
            PointF[] rightInner = new PointF[] {
                new PointF(200 * s, 56 * s),
                new PointF(162 * s, 80 * s),
                new PointF(190 * s, 114 * s)
            };
            using (SolidBrush creamBrush = new SolidBrush(Color.FromArgb(255, 254, 243, 199)))
            {
                g.FillPolygon(creamBrush, leftInner);
                g.FillPolygon(creamBrush, rightInner);
            }

            // 3. Tête principale orange vif du renard
            using (LinearGradientBrush headBrush = new LinearGradientBrush(
                new PointF(128 * s, 68 * s),
                new PointF(128 * s, 216 * s),
                Color.FromArgb(255, 251, 146, 60),
                Color.FromArgb(255, 234, 88, 12)))
            {
                g.FillEllipse(headBrush, 46 * s, 70 * s, 164 * s, 142 * s);
            }

            // 4. Joues blanches / crème kawaï + museau
            using (SolidBrush whiteFur = new SolidBrush(Color.FromArgb(255, 255, 255, 255)))
            {
                g.FillEllipse(whiteFur, 52 * s, 134 * s, 76 * s, 72 * s);
                g.FillEllipse(whiteFur, 128 * s, 134 * s, 76 * s, 72 * s);
                PointF[] muzzle = new PointF[] {
                    new PointF(86 * s, 145 * s),
                    new PointF(170 * s, 145 * s),
                    new PointF(128 * s, 214 * s)
                };
                g.FillPolygon(whiteFur, muzzle);
            }

            // 5. Petites joues roses kawaï
            using (SolidBrush blushBrush = new SolidBrush(Color.FromArgb(150, 251, 113, 133)))
            {
                g.FillEllipse(blushBrush, 64 * s, 152 * s, 24 * s, 14 * s);
                g.FillEllipse(blushBrush, 168 * s, 152 * s, 24 * s, 14 * s);
            }

            // 6. Yeux expressifs kawaï avec reflets blancs
            using (SolidBrush eyeBrush = new SolidBrush(Color.FromArgb(255, 30, 41, 59)))
            {
                g.FillEllipse(eyeBrush, 82 * s, 122 * s, 24 * s, 26 * s);
                g.FillEllipse(eyeBrush, 150 * s, 122 * s, 24 * s, 26 * s);
            }
            if (size >= 32)
            {
                using (SolidBrush sparkle = new SolidBrush(Color.White))
                {
                    g.FillEllipse(sparkle, 87 * s, 126 * s, 8 * s, 8 * s);
                    g.FillEllipse(sparkle, 155 * s, 126 * s, 8 * s, 8 * s);
                }
            }

            // 7. Truffe mignonne & sourire
            using (SolidBrush noseBrush = new SolidBrush(Color.FromArgb(255, 30, 41, 59)))
            {
                g.FillEllipse(noseBrush, 118 * s, 158 * s, 20 * s, 14 * s);
            }
            if (size >= 32)
            {
                using (Pen smilePen = new Pen(Color.FromArgb(255, 51, 65, 85), Math.Max(1.2f, 4 * s)))
                {
                    smilePen.StartCap = LineCap.Round;
                    smilePen.EndCap = LineCap.Round;
                    g.DrawArc(smilePen, 112 * s, 168 * s, 16 * s, 12 * s, 0, 180);
                    g.DrawArc(smilePen, 128 * s, 168 * s, 16 * s, 12 * s, 0, 180);
                }
            }

            // 8. Petite étoile dorée d'académie sur le front
            if (size >= 48)
            {
                using (SolidBrush starBrush = new SolidBrush(Color.FromArgb(255, 250, 204, 21)))
                {
                    g.FillEllipse(starBrush, 120 * s, 88 * s, 16 * s, 16 * s);
                }
            }
        }
        return bmp;
    }

    private static GraphicsPath RoundedRect(RectangleF bounds, float radius)
    {
        float d = radius * 2;
        GraphicsPath path = new GraphicsPath();
        path.AddArc(bounds.X, bounds.Y, d, d, 180, 90);
        path.AddArc(bounds.Right - d, bounds.Y, d, d, 270, 90);
        path.AddArc(bounds.Right - d, bounds.Bottom - d, d, d, 0, 90);
        path.AddArc(bounds.X, bounds.Bottom - d, d, d, 90, 90);
        path.CloseFigure();
        return path;
    }

    public static void Main(string[] args)
    {
        string outPath = args[0];
        int[] sizes = new int[] { 256, 64, 48, 32, 16 };
        byte[][] pngBuffers = new byte[sizes.Length][];

        for (int i = 0; i < sizes.Length; i++)
        {
            using (Bitmap bmp = RenderFoxBitmap(sizes[i]))
            using (MemoryStream ms = new MemoryStream())
            {
                bmp.Save(ms, ImageFormat.Png);
                pngBuffers[i] = ms.ToArray();
            }
        }

        using (FileStream fs = new FileStream(outPath, FileMode.Create, FileAccess.Write))
        using (BinaryWriter bw = new BinaryWriter(fs))
        {
            // En-tête ICONDIR
            bw.Write((ushort)0); // Reserved
            bw.Write((ushort)1); // Type 1 = ICO
            bw.Write((ushort)sizes.Length); // Count

            int offset = 6 + (16 * sizes.Length);
            for (int i = 0; i < sizes.Length; i++)
            {
                int sz = sizes[i];
                bw.Write((byte)(sz >= 256 ? 0 : sz)); // Width
                bw.Write((byte)(sz >= 256 ? 0 : sz)); // Height
                bw.Write((byte)0);  // Palette
                bw.Write((byte)0);  // Reserved
                bw.Write((ushort)1); // Color planes
                bw.Write((ushort)32); // Bits per pixel
                bw.Write((uint)pngBuffers[i].Length); // Image data size
                bw.Write((uint)offset); // Offset
                offset += pngBuffers[i].Length;
            }

            for (int i = 0; i < sizes.Length; i++)
            {
                bw.Write(pngBuffers[i]);
            }
        }
        Console.WriteLine("Icon generated: " + outPath);
    }
}
