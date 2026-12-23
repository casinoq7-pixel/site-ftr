#!/bin/bash
# Extraits muets : sources/films/*.mp4 -> dossier donné. Usage : bash outils/films.sh DOSSIER_VIDE
cd "$(dirname "$0")/.."; T0=$(mktemp -d); swiftc -O -suppress-warnings outils/films.swift -o $T0/monte
O=$1; mkdir -p $O
M=sources/films/DMYOpbZo16E.mp4 D=sources/films/De91Hp5M-d_.mp4 I=sources/films/DgkwaDTNZJd.mp4 T=sources/films/DZc4u-Zosu9.mp4 W=sources/films/DZyCYZagEMJ.mp4 Z=sources/films/DD7eCGYIw1-.mp4
seg(){ f=$1; shift; for t in $@; do echo "$f:$t"; done; }
CM=0,438,720,362 CZ=0,100,1276,520 CN=0,0,1276,718
$T0/monte $O/mariages.mp4 720 362 900000 $CM $(seg $M 20.0:1.6 34.0:1.2 38.0:1.2 32.0:1.2 74.3:1.2 76.05:1.2 81.3:1.0) &
$T0/monte $O/entreprises.mp4 960 540 1300000 $CN $(seg $I 40.0:1.4) $(seg $T 84.0:1.2) $(seg $I 84.0:1.4 104.3:.8) $(seg $T 20.0:1.2) $(seg $I 72.0:1.2) &
$T0/monte $O/clips.mp4 960 540 1300000 $CN $(seg $D 16.0:1.4 24.2:1.2 56.0:1.2 72.0:1.4 48.0:1.2 84.0:1.4) &
wait
$T0/monte $O/ifma.mp4 960 540 1200000 $CN $(seg $I 16.0:1.2 40.0:1.4 64.0:1.0 72.0:1.2 76.0:1.2 84.0:1.2 104.3:1.0) &
$T0/monte $O/tek.mp4 960 540 1200000 $CN $(seg $T 16.0:1.2 20.0:1.2 36.0:1.2 56.0:1.2 84.0:1.2 88.0:1.0 100.0:1.2) &
$T0/monte $O/mwc.mp4 960 540 1200000 $CN $(seg $W 8.1:1.4 12.0:1.4 48.0:1.2 64.0:1.2 128.5:2.4) &
wait
$T0/monte $O/tek007.mp4 960 390 1200000 $CZ $(seg $Z 4.5:.8 12.0:.8 20.0:1.0 32.8:1.2 40.0:1.2 64.1:1.2 72.2:1.0 88.0:1.4)

$T0/monte $O/tout.mp4 960 540 1300000 $CN $M:20.0:1.0:$CM $Z:32.8:1.2:$CZ $I:40.0:1.2 $D:16.0:1.2 $M:76.05:1.0:$CM $T:84.0:1.2 $Z:64.1:1.0:$CZ $D:72.0:1.0 $I:84.0:1.2
