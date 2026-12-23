// Agrandit un extrait muet avec la super-résolution vidéo de macOS. Compiler sous le nom main.swift. Usage : agrandir-film entree.mp4 sortie.mp4 LARGEUR HAUTEUR DEBIT
import AVFoundation
import CoreImage
import VideoToolbox
let a=CommandLine.arguments, W=Int(a[3])!, H=Int(a[4])!, br=Int(a[5])!, ctx=CIContext(options:[.workingColorSpace:NSNull(),.outputColorSpace:NSNull()]), cs:CGColorSpace?=nil
let v=AVURLAsset(url:URL(fileURLWithPath:a[1])), piste=v.tracks(withMediaType:.video)[0], w0=Int(piste.naturalSize.width), h0=Int(piste.naturalSize.height)
let r=try! AVAssetReader(asset:v), o=AVAssetReaderTrackOutput(track:piste,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]); r.add(o); r.startReading()
let c=VTSuperResolutionScalerConfiguration(frameWidth:w0,frameHeight:h0,scaleFactor:4,inputType:.video,usePrecomputedFlow:false,qualityPrioritization:.normal,revision:VTSuperResolutionScalerConfiguration.defaultRevision)!
if c.configurationModelStatus != .ready { let g=DispatchSemaphore(value:0); c.downloadConfigurationModel{e in if let e {print("modèle",e)}; g.signal()}; g.wait() }
func reserve(_ d:[String:Any],_ w:Int,_ h:Int)->CVPixelBufferPool{ var p:CVPixelBufferPool?; var q=d; q[kCVPixelBufferWidthKey as String]=w; q[kCVPixelBufferHeightKey as String]=h; CVPixelBufferPoolCreate(nil,nil,q as CFDictionary,&p); return p! }
let ps=reserve(c.sourcePixelBufferAttributes,w0,h0), pd=reserve(c.destinationPixelBufferAttributes,w0*4,h0*4); func neuf(_ p:CVPixelBufferPool)->CVPixelBuffer{ var b:CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil,p,&b); return b! }
let e=try! AVAssetWriter(outputURL:URL(fileURLWithPath:a[2]),fileType:.mp4); e.shouldOptimizeForNetworkUse=true
let i=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:br,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoAllowFrameReorderingKey:false,AVVideoMaxKeyFrameIntervalKey:50]])
let ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:i,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H]); e.add(i); e.startWriting(); e.startSession(atSourceTime:.zero)
let p=VTFrameProcessor(); try! p.startSession(configuration:c)
func petit(_ im:CIImage)->[UInt8]{ var b=[UInt8](repeating:0,count:16*9*4); ctx.render(im.transformed(by:CGAffineTransform(scaleX:16/im.extent.width,y:9/im.extent.height)),toBitmap:&b,rowBytes:64,bounds:CGRect(x:0,y:0,width:16,height:9),format:.RGBA8,colorSpace:nil); return b }
var n=0, avS:VTFrameProcessorFrame?, avD:VTFrameProcessorFrame?, av=[UInt8](), t0=Date()
while let sb=o.copyNextSampleBuffer(){ guard let px=CMSampleBufferGetImageBuffer(sb) else{continue}; autoreleasepool{
 let im=CIImage(cvPixelBuffer:px), m=petit(im); var d=0; if !av.isEmpty{for k in 0..<m.count{d+=abs(Int(m[k])-Int(av[k]))}}; av=m; if d>m.count*14{avS=nil;avD=nil} // changement de plan : on repart de zéro
 let s=neuf(ps), t=neuf(pd); ctx.render(im,to:s,bounds:im.extent,colorSpace:cs); let q=CMTime(value:CMTimeValue(n),timescale:25), fs=VTFrameProcessorFrame(buffer:s,presentationTimeStamp:q)!, fd=VTFrameProcessorFrame(buffer:t,presentationTimeStamp:q)!
 let g=DispatchSemaphore(value:0); p.process(parameters:VTSuperResolutionScalerParameters(sourceFrame:fs,previousFrame:avS,previousOutputFrame:avD,opticalFlow:nil,submissionMode:avS==nil ? .random : .sequential,destinationFrame:fd)!){_,x in if let x{print(n,x)}; g.signal()}; g.wait(); avS=fs; avD=fd
 let g4=CIImage(cvPixelBuffer:t), k=max(Double(W)/g4.extent.width,Double(H)/g4.extent.height), z=g4.applyingFilter("CILanczosScaleTransform",parameters:["inputScale":k]); var b:CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&b)
 ctx.render(z.transformed(by:CGAffineTransform(translationX:(Double(W)-z.extent.width)/2-z.extent.minX,y:(Double(H)-z.extent.height)/2-z.extent.minY)),to:b!,bounds:CGRect(x:0,y:0,width:W,height:H),colorSpace:cs)
 while !i.isReadyForMoreMediaData{usleep(2000)}; ad.append(b!,withPresentationTime:q); n+=1 } }
p.endSession(); i.markAsFinished(); let f=DispatchSemaphore(value:0); e.finishWriting{f.signal()}; f.wait(); print(a[2],n,"images",e.status.rawValue,String(format:"%.0fs",Date().timeIntervalSince(t0)))
