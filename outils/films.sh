#!/bin/bash
# Extraits muets : sources/films/*.mp4 -> dossier donné. Usage : bash outils/films.sh DOSSIER_VIDE
cd "$(dirname "$0")/.."; T0=$(mktemp -d); swiftc -O -suppress-warnings outils/films.swift -o $T0/monte
O=$1; mkdir -p $O
H=sources/films-hd
M=$H/DMYOpbZo16E.mp4 D=$H/De91Hp5M-d_.mp4 I=$H/DgkwaDTNZJd.mp4 T=$H/DZc4u-Zosu9.mp4 W=$H/DZyCYZagEMJ.mp4 Z=sources/films/DD7eCGYIw1-.mp4
seg(){ f=$1; shift; for t in $@; do echo "$f:$t"; done; }
CM=0,438,720,362 CZ=0,100,1276,520 CN=0,0,1276,718
# grand écran en Full HD, téléphone (-m) en 720p
deux(){ n=$1; shift; $T0/monte $O/$n.mp4 1916 1078 5000000 "$@"; $T0/monte $O/$n-m.mp4 1276 718 2400000 "$@"; }
$T0/monte $O/mariages-m.mp4 1080 542 3200000 $CM $(seg $M 20.0:1.6 34.0:1.2 38.0:1.2 32.0:1.2 74.3:1.2 76.05:1.2 81.3:1.0) &
$T0/monte $O/tek007-m.mp4 1276 520 2600000 $CZ $(seg $Z 4.5:.8 12.0:.8 20.0:1.0 32.8:1.2 40.0:1.2 64.1:1.2 72.2:1.0 88.0:1.4) &
deux entreprises $CN $(seg $I 40.0:1.4) $(seg $T 84.0:1.2) $(seg $I 84.0:1.4 104.3:.8) $(seg $T 20.0:1.2) $(seg $I 72.0:1.2) &
deux clips $CN $(seg $D 16.0:1.4 24.2:1.2 56.0:1.2 72.0:1.4 48.0:1.2 84.0:1.4) &
wait
deux ifma $CN $(seg $I 16.0:1.2 40.0:1.4 64.0:1.0 72.0:1.2 76.0:1.2 84.0:1.2 104.3:1.0) &
deux tek $CN $(seg $T 16.0:1.2 20.0:1.2 36.0:1.2 56.0:1.2 84.0:1.2 88.0:1.0 100.0:1.2) &
deux mwc $CN $(seg $W 8.1:1.4 12.0:1.4 48.0:1.2 64.0:1.2 128.5:2.4) &
wait
deux tout $CN $M:20.0:1.0:$CM $Z:32.8:1.2:$CZ $I:40.0:1.2 $D:16.0:1.2 $M:76.05:1.0:$CM $T:84.0:1.2 $Z:64.1:1.0:$CZ $D:72.0:1.0 $I:84.0:1.2
# les deux films qui n'existent pas en Full HD : agrandis sur le Mac (super-résolution de macOS, environ 1 min chacun)
# mkdir a && cp outils/agrandir-film.swift a/main.swift && swiftc -O a/main.swift -o a/agrandir-film
# DEBIT=5 pour un maître sans perte visible, puis : a/agrandir-film maitre/mariages-m.mp4 $O/mariages.mp4 1916 962 5000000 ; tek007 : 1916 780 4600000
# très grands écrans (-g) : a/agrandir-film EXTRAIT.mp4 $O/NOM-g.mp4 2880 1620 9000000 (mariages 2880 1446, tek007 2880 1172), environ 2 min chacun
