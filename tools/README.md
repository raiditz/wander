# Wander – 900 Image Collection Builder

This package prepares the directory structure and provides a downloader for the
300 destination records (20 countries × 15 destinations). The downloader aims
for 3 high-resolution Wikimedia Commons photographs per destination.

## Important status
The ZIP contains the full folder structure, destination manifest, and downloader.
It does **not** contain the 900 photographs yet. The execution environment used
to prepare this package could not connect to Wikimedia Commons, so downloading
the actual files must be run on a computer with internet access.

## Run it
1. Install Python 3.10 or newer.
2. Open a terminal in this folder.
3. Install the dependency: `python -m pip install requests`
4. Open `download_images.py` and replace the example User-Agent contact details
   with a real contact email.
5. Run: `python download_images.py`

The script queries Wikimedia Commons for each destination, filters for common
open licences (CC0, CC BY, CC BY-SA, public domain), prefers images at least
1400 pixels wide, downloads original files up to 25 MB each, and writes
`image_attribution.csv` with creator, licence, licence URL, source page, image
URL, dimensions, and other metadata.

## Folder layout
`images/<Country>/<NN_Destination>/image_1.jpg ... image_3.jpg`

## Licence and editorial checks
- Wikimedia Commons images have file-specific licences; do not assume one
  licence applies to every image.
- Verify each source file page and attribution before publishing.
- CC BY requires appropriate credit; CC BY-SA can impose share-alike terms
  when adaptations are distributed. Public-domain and CC0 files have different
  conditions, but retaining provenance is still recommended.
- The automated search may return fewer than 3 suitable images for some places,
  or images that need human relevance review. Check `download_report.json`,
  preview every image, and replace weak matches manually.
- Some locations may have personality, trademark, cultural heritage, or other
  rights considerations independent of copyright.
