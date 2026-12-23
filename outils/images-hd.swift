// Retrouve chaque image d'origine dans le film Full HD et l'en ressort. Usage : images-hd DOSSIER film.mp4 image.jpg ...
import AVFoundation
import VideoToolbox
import AppKit
import CoreImage
VTRegisterSupplementalVideoDecoderIfAvailable(kCMVideoCodecType_VP9)
let a=CommandLine.arguments, W=64, H=64, ctx=CIContext()
func gris(_ im:CIImage)->[UInt8]{ let s=im.transformed(by:CGAffineTransform(scaleX:Double(W)/im.extent.width,y:Double(H)/im.extent.height)); var b=[UInt8](repeating:0,count:W*H*4)
 ctx.render(s,toBitmap:&b,rowBytes:W*4,bounds:CGRect(x:0,y:0,width:W,height:H),format:.RGBA8,colorSpace:CGColorSpace(name:CGColorSpace.sRGB)!); return b }
func ecart(_ x:[UInt8],_ y:[UInt8])->Int{ var d=0; x.withUnsafeBufferPointer{p in y.withUnsafeBufferPointer{q in for i in 0..<p.count{d+=abs(Int(p[i])-Int(q[i]))}}}; return d }
let cibles=a[3...].map{(($0 as NSString).lastPathComponent,gris(CIImage(contentsOf:URL(fileURLWithPath:$0))!))}
var mieux=[(Int,Int)](repeating:(Int.max,0),count:cibles.count)
func lire(_ f:(Int,CVPixelBuffer)->Void){ let v=AVURLAsset(url:URL(fileURLWithPath:a[2])), r=try! AVAssetReader(asset:v), o=AVAssetReaderTrackOutput(track:v.tracks(withMediaType:.video)[0],outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]); r.add(o); r.startReading(); var n=0
 while let s=o.copyNextSampleBuffer(){ if let p=CMSampleBufferGetImageBuffer(s){autoreleasepool{f(n,p)}; n+=1} } }
lire{n,p in let g=gris(CIImage(cvPixelBuffer:p)); for i in cibles.indices{let d=ecart(g,cibles[i].1); if d<mieux[i].0{mieux[i]=(d,n)}}}
lire{n,p in for i in cibles.indices where mieux[i].1==n { let im=CIImage(cvPixelBuffer:p)
 try! ctx.writeJPEGRepresentation(of:im,to:URL(fileURLWithPath:a[1]+"/"+cibles[i].0),colorSpace:CGColorSpace(name:CGColorSpace.sRGB)!,options:[CIImageRepresentationOption(rawValue:kCGImageDestinationLossyCompressionQuality as String):0.96])
 print(cibles[i].0,Int(im.extent.width),Int(im.extent.height),"image",n,"écart",Double(mieux[i].0)/Double(W*H*4)) }}
