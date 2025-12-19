"use client"

import { useRef, useEffect } from "react"
import { usePanoramaHotspots } from "../../hooks/use-panorama-hotspots"

interface HotspotManagerProps {
  panoramas: any[]
  currentPanorama: string
  onPanoramaChange: (panoramaId: string) => void
  onProductPanelOpen: (hotspot: any) => void
  onGalleryOpen?: (hotspot: any) => void
  showHotspotPanel: boolean
  onToggleHotspotPanel: () => void
}

export function useHotspotManager({
  panoramas,
  currentPanorama,
  onPanoramaChange,
  onProductPanelOpen,
  onGalleryOpen,
  showHotspotPanel,
  onToggleHotspotPanel,
}: HotspotManagerProps) {
  const initializedRef = useRef(false)

  // Initialize hotspot functionality
  const {
    panoramasWithHotspots,
    isTransitioning,
    addHotspotToPanorama,
    removeHotspot,
    updateHotspot,
    initializePanorama,
    handleTransition,
  } = usePanoramaHotspots()

  // Initialize panoramas with hotspot support and add default hotspots
  useEffect(() => {
    if (!initializedRef.current && initializePanorama && addHotspotToPanorama) {
      // Initialize all panoramas
      panoramas.forEach((panorama, index) => {
        initializePanorama(panorama)
      })

      // Add default hotspots after a short delay
      setTimeout(() => {
        // Add navigation hotspot for outside view to building entry
        addHotspotToPanorama("panorama-outside", {
          position: [30, -10, 5],
          targetPanoramaId: "panorama-entry",
          label: "Enter ShopNan",
          type: "navigation",
        })
        // addHotspotToPanorama("panorama-outside", {
        //   position: [-15, -10, 40],
        //   targetPanoramaId: "panorama-right",
        //   scale: 1.4,
        //   label: "to the right",
        //   type: "navigation",
        // })
        addHotspotToPanorama("panorama-outside", {
          position: [15, 0, 33],
          targetPanoramaId: "panorama-entry",
          label: "helo",
          scale:1,
          type: "link",
          linkUrl: "https://www.tirabasso.com"
        })
/////////////////////ebtry 



        // Default hotspots for Entry View
        addHotspotToPanorama("panorama-entry", {
          position: [35, -9, -15],
          targetPanoramaId: "panorama-left",
          label: "New Hotspot left",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-entry", {
          position: [25, -20, -45],
          // targetPanoramaId: "panorama-right",
          targetPanoramaId: "panorama-center",

          label: "New Hotspot right",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-entry", {
          position: [5, -12, 25],
          // targetPanoramaId: "panorama-right",
          targetPanoramaId: "panorama-middle",

          label: "New Hotspot righht2",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-entry", {
          position: [-30, -15, 0],
          targetPanoramaId: "panorama-outside",
          label: "New Hotspot center",
          type: "navigation",
        })
            addHotspotToPanorama("panorama-entry", {
          position: [52, -31, -19],
          targetPanoramaId: "panorama-outside",
          label: "hat 5",
          productName:"FEDORA HAT WITH EMBOSSING",
          imgUrl: "/hatPics/farRight/hat5.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20embossing/",
          qrcodeimageurl: "/Hatqr/hat5qr.png",
        })
          addHotspotToPanorama("panorama-entry", {
          position: [40, -25, 13],
          targetPanoramaId: "panorama-far-right",
          label: "hat 1",
          productName: "INDIANA JONES HAT WITH GROSGRAIN RIBBON AND STITCHING",
          imgUrl:"/hatPics/right/hat1.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/indiana%20jones%20hat%20with%20grosgrain%20ribbon%20and%20stitching/",
          qrcodeimageurl: "/Hatqr/hat1qr.png",
        })

             addHotspotToPanorama("panorama-entry", {
          position: [53, -41, 0],
          targetPanoramaId: "panorama-outside",
          label: "hat 6",
          productName:"COWBOY HAT WITH PATCH",
          imgUrl: "/hatPics/farRight/hat6.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/cowboy%20hat%20with%20patch/",
          qrcodeimageurl: "/Hatqr/hat6qr.png",
        })
        // addHotspotToPanorama("panorama-entry", {
        //   position: [-25, -2, -50],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 13",
        //   productName: "EXTRA-FINE MALTED RAFIA FEDORA HAT",
        //   imgUrl: "/hatPics/entry/hat13.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/extra-fine%20malted%20rafia%20fedora%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat13qr.png",
        //   type: "product",
        // })

        // addHotspotToPanorama("panorama-entry", {
        //   position: [-7, -10, -60],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 14",
        //   productUrl:"https://www.tirabasso.com",
        //   productName:"CROCHET PAMELA BAG",
        //   imgUrl: "/hatPics/entry/hat14.png",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/crochet%20pamela%20bag/",
        //   qrcodeimageurl: "/Hatqr/hat14qr.png",
        //   type: "product",
        // })
        //  addHotspotToPanorama("panorama-entry", {
        //   position: [20, 3, -40],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 15",
        //   productName:"ORIGINAL PANAMA BORSALINO HAT GRADE 10",
        //   imgUrl: "/hatPics/entry/hat15.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/original%20panama%20borsalino%20hat%20grade%2010jhoot/",
        //   qrcodeimageurl: "/Hatqr/hat15qr.png",
        //   type: "product",
        // })
        //   addHotspotToPanorama("panorama-entry", {
        //   position: [15, -10, -50],
        //   targetPanoramaId: "panorama-outside",
        //   productName: "STRIPED CROCHET PAMELA HAT",
        //   imgUrl: "/hatPics/entry/hat16.png",
        //   label: "hat 16",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/striped%20crochet%20pamela%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat16qr.png",
        //   type: "product",
        // })
        //  addHotspotToPanorama("panorama-entry", {
        //   position: [50, -21, 10],
        //   targetPanoramaId: "panorama-outside",
        //   productName:"PAMELA FRANGE",
        //   imgUrl: "/hatPics/entry/hat17.png",
        //   productUrl:"https://www.tirabasso.com",
        //   label: "hat 17",
        //   arViewUrl: "https://exquisite-selkie-a8865e.netlify.app/",
        //   qrcodeimageurl: "/Hatqr/hat17qr.png",
        //   type: "product",
        // })
        //  addHotspotToPanorama("panorama-entry", {
        //   position: [16, -2, 40],
        //   targetPanoramaId: "panorama-outside",
        //   productName:"RAFFIA STRAW HAT",
        //   productUrl:"https://www.tirabasso.com",
        //   imgUrl: "/hatPics/entry/hat18.png",
        //   label: "hat 18",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/raffia%20straw%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat18qr.png",
        //   type: "product",
        // })

        // addHotspotToPanorama("panorama-entry", {
        //   position: [-3, -5, 40],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 19",
        //   productUrl:"https://www.tirabasso.com",
        //   productName:"PAPER PORK PIE HAT",
        //   imgUrl: "/hatPics/entry/hat19.png",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/paper%20pork%20pie%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat19qr.png",
        //   type: "product",
        // })


        //  addHotspotToPanorama("panorama-entry", {
        //   position: [-15, -5, 35],
        //   targetPanoramaId: "panorama-outside",
        //   productName:"PAPER COWBOY HAT WITH PRINTED RIBBON",
        //   imgUrl: "/hatPics/entry/hat20.png",
        //   label: "hat 20",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/paper%20cowboy%20hat%20with%20printed%20ribbon/",
        //   qrcodeimageurl: "/Hatqr/hat20qr.png",
        //   type: "product",
        // })







        //////////////////////////////////////////////enry end
        // Default hotspots for Right View
        // ------------------ riht wale
        addHotspotToPanorama("panorama-right", {
          position: [10, -17, -22],

          targetPanoramaId: "panorama-left",
          label: "New Hotspot",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-right", {
          position: [-17, -14, -20],

          targetPanoramaId: "panorama-center",
          label: "New Hotspot2",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-right", {
          position: [-38, -12, 0],

          targetPanoramaId: "panorama-entry",
          label: "New Hotspot to entry",
          type: "navigation",
        })

        
        addHotspotToPanorama("panorama-right", {
          position: [-10, -14, 30],

          targetPanoramaId: "panorama-far-right",
          label: "to main",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-right", {
          position: [44, -6, 0],
          targetPanoramaId: "panorama-outside",
          label: "hat 4",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS",
          imgUrl: "/hatPics/farRight/hat4.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/coated%20gro%20indiana%20jones%20hat%20with%20tassels/",
          qrcodeimageurl: "/Hatqr/hat4qr.png",
        })
        addHotspotToPanorama("panorama-right", {
          position: [44, -15, -20],
          targetPanoramaId: "panorama-outside",
          label: "hat 4a",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS aa",
          imgUrl: "/hatPics/right/hat17.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/51/",
          qrcodeimageurl: "/Hatqr/hat51qr.png",
        })

        addHotspotToPanorama("panorama-right", {
          position: [44, -13, 20],
          targetPanoramaId: "panorama-outside",
          label: "hat 4b",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS bb",
          imgUrl: "/hatPics/right/hat16.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/52/",
          qrcodeimageurl: "/Hatqr/hat52qr.png",
        })
/////products

  // addHotspotToPanorama("panorama-right", {
  //         position: [-40, 20, 40],
  //         targetPanoramaId: "panorama-far-right",
  //         label: "hat 1",
  //         productName: "INDIANA JONES HAT WITH GROSGRAIN RIBBON AND STITCHING",
  //         imgUrl:"/hatPics/right/hat1.png",
  //         type: "product",
  //         productUrl:"https://www.tirabasso.com",
  //         arViewUrl: "https://gilded-naiad-5cfede.netlify.app/indiana%20jones%20hat%20with%20grosgrain%20ribbon%20and%20stitching/",
  //         qrcodeimageurl: "/Hatqr/hat1qr.png",
  //       })

  //       addHotspotToPanorama("panorama-right", {
  //         position: [-40, 10, 15],
  //         targetPanoramaId: "panorama-far-right",
  //         label: "hat 2",
  //         productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND STITCHING",
  //         // productName: "INDIANA JONES HAT WITH GROSGRAIN RIBBON AND STITCHING",
  //         imgUrl:"/hatPics/right/hat3.png",
  //         productUrl:"https://www.tirabasso.com",
  //         arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20grosgrain%20ribbon%20and%20stitching/",
  //         qrcodeimageurl: "/Hatqr/hat2qr.png",
  //         type: "product",
  //       })

  //        addHotspotToPanorama("panorama-right", {
  //         position: [-60, 20, -5],
  //         targetPanoramaId: "panorama-far-right",
  //         label: "hat 3",
  //         // productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND STITCHING",
  //         productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND WING EMBROIDERY",
  //         imgUrl:"/hatPics/right/hat2.png",
  //         productUrl:"https://www.tirabasso.com",
  //         arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20grosgrain%20ribbon%20and%20wing%20embroidery/",
  //         qrcodeimageurl: "/Hatqr/hat3qr.png",
  //         type: "product",
  //       })



//////////// right end 
        // Default hotspots for Left View
        addHotspotToPanorama("panorama-left", {
          position: [-20, -10, 40],
          targetPanoramaId: "panorama-far-right",
          label: "New Hotspot middle",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-left", {
          position: [-17, -10, -5],
          targetPanoramaId: "panorama-center",
          label: "New Hotspot main",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-left", {
          position: [-35, -10,5],
          targetPanoramaId: "panorama-entry",
          label: "New Hotspot to entry",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-left", {
          position: [-4, -18, 35],
          targetPanoramaId: "panorama-right",
          label: "New Hotspot middle2",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-left", {
          position: [33, -42, -13],
          targetPanoramaId: "panorama-outside",
          label: "hat 7a",
          productName:"LAPIN FELT BORSALINO HAT WITH MIRAGE RIBBON ",
          imgUrl: "/hatPics/left/hat14.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/54",
          qrcodeimageurl: "/Hatqr/hat54qr.png",
        })

        addHotspotToPanorama("panorama-left", {
          position: [33, -33, 20],
          targetPanoramaId: "panorama-outside",
          label: "hat 7b",
          productName:"LAPIN FELT BORSALINO HAT WITH MIRAGE RIBBON",
          imgUrl: "/hatPics/left/hat15.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/53/",
          qrcodeimageurl: "/Hatqr/hat53qr.png",
        })

        // addHotspotToPanorama("panorama-left", {
        //   position: [-16, -31,40],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 30",
        //   productName:"WOVEN STRAW FLAT HAT",
        //   imgUrl: "/hatPics/left/hat30.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/woven%20straw%20flat%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat30qr.png",
        //   type: "product",
        // })
        // addHotspotToPanorama("panorama-left", {
        //   position: [-25, -18, 25],
        //   targetPanoramaId: "",
        //   label: "View Gallery",
        //   type: "gallery",
        //   scale: 1.2,
        //   galleryPath: "/gallery", // looks for /public/gallery
        //   galleryCount: 5          // expects 1.png..5.png
        // })

        // addHotspotToPanorama("panorama-left", {
        //   position: [-36, -25,15],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 31",
        //   productName:"RAFFIA - STRAW HAT",
        //   imgUrl:"/hatPics/left/hat31.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/raffia%20-%20straw%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat31qr.png",
        // })
        // addHotspotToPanorama("panorama-left", {
        //   position: [0, -20,-40],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 32",
        //   productName:"CROCHET PAMELA BAG WITH DIAMOND PATTERN",
        //   imgUrl: "/hatPics/left/hat32.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/crochet%20pamela%20bag%20with%20diamond%20pattern/",
        //   qrcodeimageurl: "/Hatqr/hat32qr.png",
        // })
        // addHotspotToPanorama("panorama-left", {
        //   position: [20, -38,-40],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 33",
        //   productName:"CROCHET PAMELA HAT WITH DIAMOND PATTERN",
        //   imgUrl: "/hatPics/left/hat33.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/crochet%20pamela%20hat%20with%20diamond%20pattern/",
        //   qrcodeimageurl: "/Hatqr/hat33qr.png",
        // })








        // Add navigation hotspot for center view to right view
        addHotspotToPanorama("panorama-center", {
          position: [-12, -15, -40],
          targetPanoramaId: "panorama-entry",
          label: "To Right View",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-center", {
          position: [-40, -10, -10],
          targetPanoramaId: "panorama-middle",
          label: "To left View",
          type: "navigation",
        }) 

        addHotspotToPanorama("panorama-center", {
          position: [1, -9, 26],
          targetPanoramaId: "panorama-left",
          label: "To left View2",
          type: "navigation",
        }) 

               addHotspotToPanorama("panorama-center", {
          position: [33, -31, -3],
          targetPanoramaId: "panorama-outside",
          label: "hat 7",
          productName:"LAPIN FELT BORSALINO HAT WITH MIRAGE RIBBON",
          imgUrl: "/hatPics/farRight/hat7.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/lapin%20felt%20borsalino%20hat%20with%20mirage%20ribbon/",
          qrcodeimageurl: "/Hatqr/hat7qr.png",
        })

        addHotspotToPanorama("panorama-center", {
          position: [33, -27, 9],
          targetPanoramaId: "panorama-outside",
          label: "hat 7a",
          productName:"LAPIN FELT BORSALINO HAT WITH MIRAGE RIBBON",
          imgUrl: "/hatPics/farRight/hat13.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/55",
          qrcodeimageurl: "/Hatqr/hat55qr.png",
        })

   
        
        //  addHotspotToPanorama("panorama-center", {
        //   position: [50, 10, 20],
        //   targetPanoramaId: "panorama-entry",
        //   productName:"ORIGINAL PANAMA BORSALINO HAT GRADE 10",
        //   imgUrl: "/hatPics/center/hat21.png",
        //   label: "hat 21",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/original%20panama%20borsalino%20hat%20grade%2010/",
        //   qrcodeimageurl: "/Hatqr/hat21qr.png",
        //   type: "product",
        // })   
        //  addHotspotToPanorama("panorama-center", {
        //   position: [50, 7, -11],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 22",
        //   productName:"STITCHED PERORATED PAMELA HAT",
        //   imgUrl: "/hatPics/center/hat22.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/stitched%20perorated%20pamela%20hat/",
        //   qrcodeimageurl:"/Hatqr/hat22qr.png",
        //   type: "product",
        // })  
        
        //  addHotspotToPanorama("panorama-center", {
        //   position: [50, 5, -27],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 23",
        //   productName:"FEDOARA HAT WITH LARGE PERFORATED BRIM",
        //   imgUrl: "/hatPics/center/hat23.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedoara%20hat%20with%20large%20perforated%20brim/",
        //   qrcodeimageurl: "/Hatqr/hat23qr.png",
        //   type: "product",
        // })  
        //  addHotspotToPanorama("panorama-center", {
        //   position: [40, 15, 70],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 24",
        //   productName:"FEDORA HAT WITH PERFORATED CROWN",
        //   imgUrl: "/hatPics/center/hat24.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20perforated%20crown/",
        //   qrcodeimageurl: "/Hatqr/hat24qr.png",
        //   type: "product",
        // })  

        //  addHotspotToPanorama("panorama-center", {
        //   position: [0, 6, 60],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 25",
        //   productName:"EXTRA-FINE BORSALINO HAT",
        //   imgUrl: "/hatPics/center/hat25.png",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/extra-fine%20borsalino%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat25qr.png",
        //   type: "product",
        // }) 
        
        //  addHotspotToPanorama("panorama-center", {
        //   position: [-40, 0, 55],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 26",
        //   productName:"FINE CROCHET INDIANA JONES HAT",
        //   imgUrl: "/hatPics/center/hat26.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fine%20crochet%20indiana%20jones%20hat/",
        //   qrcodeimageurl: "/Hatqr/hat26qr.png",
        // }) 

        // addHotspotToPanorama("panorama-center", {
        //   position: [-17, -35, -55],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 27",
        //   productName:"BUCKET HAT IN KNIT WITH STRASS CORD",
        //   imgUrl: "/hatPics/center/hat27.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/bucket%20hat%20in%20knit%20with%20strass%20cord/",
        //   qrcodeimageurl: "/Hatqr/hat27qr.png",
        // }) 

        //  addHotspotToPanorama("panorama-center", {
        //   position: [8, -38, -56],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 28",
        //   productName:"HAT CUT WITH VISOR AND BAND",
        //   imgUrl: "/hatPics/center/hat28.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/hat%20cut%20with%20visor%20and%20band/",
        //   qrcodeimageurl: "/Hatqr/hat28qr.png",
        // }) 

        //  addHotspotToPanorama("panorama-center", {
        //   position: [33, -37, -56],
        //   targetPanoramaId: "panorama-entry",
        //   label: "hat 29",
        //   productName:"CROCHET BUCKET HAT WITH CUT-OUTS",
        //   imgUrl: "/hatPics/center/hat29.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/crochet%20bucket%20hat%20with%20cut-outs/",
        //   qrcodeimageurl: "/Hatqr/hat29qr.png",
        // }) 




        // Add sample product hotspots for center view only
        // addHotspotToPanorama("panorama-center", {
        //   position: [30, 2.5, 7],
        //   targetPanoramaId: "",
        //   label: "3d product",
        //   type: "product",
        // })

        // addHotspotToPanorama("panorama-center", {
        //   position: [17, -33, -3],
        //   targetPanoramaId: "",
        //   label: "show all products",
        //   type: "product",
        // })
////////middle
addHotspotToPanorama("panorama-middle", {
  position: [15, -16, 40],
  targetPanoramaId: "panorama-entry",
  label: "to entry",
  type: "navigation",
})

addHotspotToPanorama("panorama-middle", {
  position: [-53, -14, 2],
  targetPanoramaId: "panorama-right",
  label: "to right",
  type: "navigation",
})

addHotspotToPanorama("panorama-middle", {
  position: [-60, -13, 20],
  targetPanoramaId: "panorama-center",
  label: "to right center",
  type: "navigation",
})

addHotspotToPanorama("panorama-middle", {
  position: [-10, -20, -30],
  targetPanoramaId: "panorama-far-right",
  label: "to new",
  type: "navigation",
})
addHotspotToPanorama("panorama-middle", {
          position: [40, -43, -10],
          targetPanoramaId: "panorama-far-right",
          label: "hat 2",
          productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND STITCHING",
          // productName: "INDIANA JONES HAT WITH GROSGRAIN RIBBON AND STITCHING",
          imgUrl:"/hatPics/right/hat3.png",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20grosgrain%20ribbon%20and%20stitching/",
          qrcodeimageurl: "/Hatqr/hat2qr.png",
          type: "product",
        })

                 addHotspotToPanorama("panorama-middle", {
                  position: [40, -39, 10],
          targetPanoramaId: "panorama-far-right",
          label: "hat 3",
          // productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND STITCHING",
          productName: "FEDORA HAT WITH GROSGRAIN RIBBON AND WING EMBROIDERY",
          imgUrl:"/hatPics/right/hat2.png",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20grosgrain%20ribbon%20and%20wing%20embroidery/",
          qrcodeimageurl: "/Hatqr/hat3qr.png",
          type: "product",
        })
////////// far rught
        addHotspotToPanorama("panorama-far-right", {
          position: [-5, -16, -35],
          targetPanoramaId: "panorama-right",
          label: "to right",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-far-right", {
          position: [-15, -13, 7],
          targetPanoramaId: "panorama-middle",
          label: "to middle",
          type: "navigation",
        })
        addHotspotToPanorama("panorama-far-right", {
          position: [-25, -10, 0],
          targetPanoramaId: "panorama-entry",
          label: "to entry",
          type: "navigation",
        })

        addHotspotToPanorama("panorama-far-right", {
          position: [44, -7, 0],
          targetPanoramaId: "panorama-outside",
          label: "hat 4x",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS",
          imgUrl: "/hatPics/farRight/hat18.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/50/",
          qrcodeimageurl: "/Hatqr/hat50qr.png",
        })
        addHotspotToPanorama("panorama-far-right", {
          position: [44, -15, 12],
          targetPanoramaId: "panorama-outside",
          label: "hat 4y",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS",
          imgUrl: "/hatPics/farRight/hat19.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/49/",
          qrcodeimageurl: "/Hatqr/hat49qr.png",
        })
        addHotspotToPanorama("panorama-far-right", {
          position: [44, -21, 20],
          targetPanoramaId: "panorama-outside",
          label: "hat 4z",
          productName:"COATED GRO INDIANA JONES HAT WITH TASSELS ",
          imgUrl: "/hatPics/farRight/hat20.png",
          type: "product",
          productUrl:"https://www.tirabasso.com",
          arViewUrl: "https://gilded-naiad-5cfede.netlify.app/48/",
          qrcodeimageurl: "/Hatqr/hat48qr.png",
        })
        // addHotspotToPanorama("panorama-far-right", {
        //   position: [64, 5, -50],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 4",
        //   productName:"COATED GRO INDIANA JONES HAT WITH TASSELS",
        //   imgUrl: "/hatPics/farRight/hat4.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/coated%20gro%20indiana%20jones%20hat%20with%20tassels/",
        //   qrcodeimageurl: "/Hatqr/hat4qr.png",
        // })

        // addHotspotToPanorama("panorama-far-right", {
        //   position: [54, 0, -20],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 5",
        //   productName:"FEDORA HAT WITH EMBOSSING",
        //   imgUrl: "/hatPics/farRight/hat5.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20embossing/",
        //   qrcodeimageurl: "/Hatqr/hat5qr.png",
        // })
        // addHotspotToPanorama("panorama-far-right", {
        //   position: [53, 5, 0],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 6",
        //   productName:"COWBOY HAT WITH PATCH",
        //   imgUrl: "/hatPics/farRight/hat6.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/cowboy%20hat%20with%20patch/",
        //   qrcodeimageurl: "/Hatqr/hat6qr.png",
        // })

        //  addHotspotToPanorama("panorama-far-right", {
        //   position: [53, 10, 35],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 7",
        //   productName:"LAPIN FELT BORSALINO HAT WITH MIRAGE RIBBON",
        //   imgUrl: "/hatPics/farRight/hat7.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/lapin%20felt%20borsalino%20hat%20with%20mirage%20ribbon/",
        //   qrcodeimageurl: "/Hatqr/hat7qr.png",
        // })
        // addHotspotToPanorama("panorama-far-right", {
        //   position: [-30, 0, 30],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 8",
        //   productName:"DYED DENIM FLAT CAP WITH FRAYED SIDES",
        //   imgUrl: "/hatPics/farRight/hat8.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/dyed%20denim%20flat%20cap%20with%20frayed%20sides/",
        //   qrcodeimageurl:"/Hatqr/hat8qr.png",
        // })
        //  addHotspotToPanorama("panorama-far-right", {
        //   position: [-50, 0, 30],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 9",
        //   productName:"STEWART PATTERN HAT WITH FRAYED VISOR",
        //   imgUrl: "/hatPics/farRight/hat9.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/stewart%20pattern%20hat%20with%20frayed%20visor/",
        //   qrcodeimageurl: "/Hatqr/hat9qr.png",
        // })
        //  addHotspotToPanorama("panorama-far-right", {
        //   position: [-40, 1, 5],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 10",
        //   productName:"SIX-PANEL BASEBALL CAP WITH BUTTON",
        //   imgUrl: "/hatPics/farRight/hat10.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/six-panel%20baseball%20cap%20with%20button/",
        //   qrcodeimageurl: "/Hatqr/hat10qr.png",
        // })
        // addHotspotToPanorama("panorama-far-right", {
        //   position: [-35, 0, -15],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 11",
        //   productName:"FISHERMAN STYLE HAT WITH DENIM CHINSTRAP QUILTED BRIM AND DOUBLE FRAYING",
        //   imgUrl: "/hatPics/farRight/hat11.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fisherman%20style%20hat%20with%20denim%20chinstrap%20quilted%20brim%20and%20double%20fraying/",
        //   qrcodeimageurl: "/Hatqr/hat11qr.png",
        // })
        //  addHotspotToPanorama("panorama-far-right", {
        //   position: [0, -20, -40],
        //   targetPanoramaId: "panorama-outside",
        //   label: "hat 12",
        //   productName:"FEDORA HAT WITH GROSGRAIN RIBBON AND STITCHING",
        //   imgUrl: "/hatPics/farRight/hat12.png",
        //   type: "product",
        //   productUrl:"https://www.tirabasso.com",
        //   arViewUrl: "https://gilded-naiad-5cfede.netlify.app/fedora%20hat%20with%20grosgrain%20ribbon%20and%20stitching/",
        //   qrcodeimageurl:"/Hatqr/hat12qr.png",
        // })






        
      }, 100)

      


      


      /////////// far rught end
      initializedRef.current = true
    }
  }, [initializePanorama, addHotspotToPanorama, panoramas])

  // Get current panorama with hotspots
  const getCurrentPanoramaWithHotspots = () => {
    const current = panoramasWithHotspots.find((p) => p.id === currentPanorama)
    
    if (!current) {
      console.warn(`⚠️ [HOTSPOT MANAGER] Current panorama not found in hotspots: ${currentPanorama}`)
    }
    
    return current
  }

  // Handle hotspot clicks - either transition between panoramas or open product panel
  const handleHotspotClick = async (hotspot: any) => {
    const startTime = Date.now()
    
    if (hotspot.type === "navigation") {
      try {
        await handleTransition(hotspot.targetPanoramaId)
        onPanoramaChange(hotspot.targetPanoramaId)
      } catch (error) {
        const transitionTime = Date.now() - startTime
        console.error(`❌ [HOTSPOT MANAGER] Navigation failed after ${transitionTime}ms:`, error)
      }
      
    } else if (hotspot.type === "product") {
      try {
        // Pass the full hotspot data instead of just the name
        onProductPanelOpen(hotspot)
      } catch (error) {
        const actionTime = Date.now() - startTime
        console.error(`❌ [HOTSPOT MANAGER] Failed to open product panel after ${actionTime}ms:`, error)
      }
    } else if (hotspot.type === "link") {
      try {
        if (hotspot.linkUrl) {
          window.open(hotspot.linkUrl, '_blank', 'noopener,noreferrer')
        } else {
          console.warn('⚠️ [HOTSPOT MANAGER] Link hotspot clicked but no linkUrl provided')
        }
      } catch (error) {
        const actionTime = Date.now() - startTime
        console.error(`❌ [HOTSPOT MANAGER] Failed to open link after ${actionTime}ms:`, error)
      }
    } else if (hotspot.type === "gallery") {
      try {
        if (onGalleryOpen) {
          onGalleryOpen(hotspot)
        } else {
          onProductPanelOpen(hotspot)
        }
      } catch (error) {
        const actionTime = Date.now() - startTime
        console.error(`❌ [HOTSPOT MANAGER] Failed to open gallery after ${actionTime}ms:`, error)
      }
    } else {
      console.warn(`⚠️ [HOTSPOT MANAGER] Unknown hotspot type: ${hotspot.type}`)
    }
  }

  return {
    panoramasWithHotspots,
    isTransitioning,
    addHotspotToPanorama,
    removeHotspot,
    updateHotspot,
    getCurrentPanoramaWithHotspots,
    handleHotspotClick,
    onToggleHotspotPanel,
  }
} 