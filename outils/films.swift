// monte sortie.mp4 LARGEUR HAUTEUR DEBIT cropX,cropY,cropW,cropH fichier:debut:duree[:crop] ...
import AVFoundation
import CoreImage
import VideoToolbox
VTRegisterSupplementalVideoDecoderIfAvailable(kCMVideoCodecType_VP9)
let a=CommandLine.arguments, W=Int(a[2])!, H=Int(a[3])!, br=Int(Double(a[4])!*(Double(ProcessInfo.processInfo.environment["DEBIT"] ?? "1")!)), c0=a[5].split(separator:",").map{Double($0)!}
let w=try! AVAssetWriter(outputURL:URL(fileURLWithPath:a[1]),fileType:.mp4); w.shouldOptimizeForNetworkUse=true
let i=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:br,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoAllowFrameReorderingKey:false,AVVideoMaxKeyFrameIntervalKey:50]])
let ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:i,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H])
w.add(i); w.startWriting(); w.startSession(atSourceTime:.zero)
let ctx=CIContext(options:[.workingColorSpace:NSNull(),.outputColorSpace:NSNull()]) // couleurs d'origine, sans conversion
let cs:CGColorSpace?=nil; var n=0
for s in a[6...]{ let p=s.split(separator:":"); let asset=AVURLAsset(url:URL(fileURLWithPath:String(p[0]))); let t=asset.tracks(withMediaType:.video)[0]
 let ns=t.naturalSize, e=Double(ns.width)/(ns.width<ns.height ? 720:1276) // les cadres sont écrits pour du 720p
 let c=(p.count>3 ? p[3].split(separator:",").map{Double($0)!} : c0).map{$0*e}
 let r=try! AVAssetReader(asset:asset); r.timeRange=CMTimeRange(start:CMTime(seconds:Double(p[1])!,preferredTimescale:600),duration:CMTime(seconds:Double(p[2])!,preferredTimescale:600))
 let o=AVAssetReaderTrackOutput(track:t,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]); r.add(o); r.startReading()
 while let sb=o.copyNextSampleBuffer(){ guard let px=CMSampleBufferGetImageBuffer(sb) else{continue}
  let ph=Double(CVPixelBufferGetHeight(px)); var im=CIImage(cvPixelBuffer:px)
  im=im.cropped(to:CGRect(x:c[0],y:ph-c[1]-c[3],width:c[2],height:c[3])).transformed(by:CGAffineTransform(translationX:-c[0],y:-(ph-c[1]-c[3])))
  let k=max(Double(W)/c[2],Double(H)/c[3]); im=im.transformed(by:CGAffineTransform(scaleX:k,y:k))
  im=im.transformed(by:CGAffineTransform(translationX:(Double(W)-c[2]*k)/2,y:(Double(H)-c[3]*k)/2))
  var b:CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&b)
  ctx.render(im,to:b!,bounds:CGRect(x:0,y:0,width:W,height:H),colorSpace:cs)
  while !i.isReadyForMoreMediaData{usleep(2000)}; ad.append(b!,withPresentationTime:CMTime(value:CMTimeValue(n),timescale:25)); n+=1 } }
i.markAsFinished(); let g=DispatchSemaphore(value:0); w.finishWriting{g.signal()}; g.wait(); print(a[1],n,"images",w.status.rawValue)
