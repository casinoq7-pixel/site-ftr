// Agrandit des images avec le modèle de super-résolution de macOS, sur le Mac. Compiler sous le nom main.swift. Usage : agrandir DOSSIER image.jpg ...
import AVFoundation
import CoreImage
import VideoToolbox
let a=CommandLine.arguments, ctx=CIContext(options:[.workingColorSpace:NSNull()]), sRGB=CGColorSpace(name:CGColorSpace.sRGB)!
print("disponible",VTSuperResolutionScalerConfiguration.isSupported,"facteurs",VTSuperResolutionScalerConfiguration.supportedScaleFactors)
func tampon(_ w:Int,_ h:Int,_ at:[String:Any])->CVPixelBuffer{ var b:CVPixelBuffer?; var d=at; d[kCVPixelBufferIOSurfacePropertiesKey as String]=[:] as [String:Any]
 let f=(at[kCVPixelBufferPixelFormatTypeKey as String] as? [OSType])?.first ?? (at[kCVPixelBufferPixelFormatTypeKey as String] as? OSType) ?? kCVPixelFormatType_64RGBAHalf
 d[kCVPixelBufferPixelFormatTypeKey as String]=f; CVPixelBufferCreate(nil,w,h,f,d as CFDictionary,&b); return b! }
for p in a[2...]{ let im=CIImage(contentsOf:URL(fileURLWithPath:p))!, w=Int(im.extent.width), h=Int(im.extent.height), nom=((p as NSString).lastPathComponent as NSString).deletingPathExtension
 guard let c=VTSuperResolutionScalerConfiguration(frameWidth:w,frameHeight:h,scaleFactor:4,inputType:.image,usePrecomputedFlow:false,qualityPrioritization:.normal,revision:VTSuperResolutionScalerConfiguration.defaultRevision) else { print(nom,w,h,"taille refusée"); continue }
 if c.configurationModelStatus != .ready { print("modèle à charger…"); do { try await c.downloadConfigurationModel() } catch { print("modèle :",error); exit(1) } }
 let s=tampon(w,h,c.sourcePixelBufferAttributes), d=tampon(w*4,h*4,c.destinationPixelBufferAttributes)
 ctx.render(im,to:s,bounds:im.extent,colorSpace:sRGB)
 let t0=Date(), v=VTFrameProcessor()
 do { try v.startSession(configuration:c)
  let q=VTSuperResolutionScalerParameters(sourceFrame:VTFrameProcessorFrame(buffer:s,presentationTimeStamp:.zero)!,previousFrame:nil,previousOutputFrame:nil,opticalFlow:nil,submissionMode:.random,destinationFrame:VTFrameProcessorFrame(buffer:d,presentationTimeStamp:.zero)!)!
  let g=DispatchSemaphore(value:0); var pb:Error?; v.process(parameters:q){ _,e in pb=e; g.signal() }; g.wait(); v.endSession(); if let pb { throw pb } // attendre la fin, sinon l'image sort noire
  let o=CIImage(cvPixelBuffer:d,options:[.colorSpace:sRGB])
  try ctx.writeJPEGRepresentation(of:o,to:URL(fileURLWithPath:a[1]+"/"+nom+".jpg"),colorSpace:sRGB,options:[CIImageRepresentationOption(rawValue:kCGImageDestinationLossyCompressionQuality as String):0.95])
  print(nom,w,h,"->",w*4,h*4,String(format:"%.1fs",Date().timeIntervalSince(t0)))
 } catch { print(nom,"échec",error) } }
