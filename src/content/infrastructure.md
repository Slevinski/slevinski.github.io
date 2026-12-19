# Infrastructure

I maintain SignPuddle and develop software for writing signed languages. Here you can look up a sign, save a dictionary, or add SignWriting to an application.

My work on SignWriting Platform V3 includes the [SignPuddle rewrite](https://github.com/sutton-signwriting/signpuddle) for the Nexus server. The [Sutton SignWriting Platform](/publications/) is the publication record for my eight research series.

<section id="services">

## Writing and dictionaries

- ### [SignPuddle dictionaries](https://signbank.org/sp20/)

  Search by word or handshape in the [US dictionary](https://signbank.org/sp20/index.php?ui=1&sgn=4) or choose another collection. Signers contribute entries in their own languages.

- ### [SignMaker editor](https://www.sutton-signwriting.io/signmaker/)

  Arrange hands, faces, and movement arrows to write a sign. I created SignMaker. Amit Moryossef built the SignMaker 2 web app.

- ### [Export the US dictionary](https://signbank.org/sp20/export.php?ui=1&sgn=4)

  Choose “Entire Puddle” and then “Download” to save a copy in SignPuddle Markup Language (SPML).

</section>

<section>

## Books and websites

- ### [SignWriting Library](https://www.signwriting.org/library/)

  Read children’s stories and newsletters in SignWriting, explore classroom projects, or browse the PDF archive.

- ### [Sutton SignWriting Office](https://office.signwriting.org/)

  Select a country or region to find sign languages used there. The Office lists contacts for questions about SignWriting.

- ### [Software documentation](https://www.sutton-signwriting.io/)

  Find the Formal SignWriting specification, sample code for loading fonts, and links to library documentation.

</section>

<section>

## Encoding signed text

- ### [FSW and SWU](/publications/formal-signwriting/fsw-and-swu/)

  I developed Formal SignWriting in ASCII (FSW) and SignWriting in Unicode (SWU). Both record the symbols in a sign and their positions as plain text.

- ### [Formal SignWriting Analyzer](/analyzer/)

  Paste a sign to compare its FSW and SWU spellings. Edit a coordinate to see a symbol move in the drawing.

- ### [Unicode 8 library](https://github.com/sutton-signwriting/unicode8)

  Inspect the SignWriting characters added to the Unicode Standard in version 8. SWU uses a separate encoding.

</section>

<section>

## ISWA 2010 symbols and fonts

- ### [Alphabet Viewer](/alphabet/)

  Explore the International SignWriting Alphabet 2010 (ISWA 2010). Choose a handshape to compare its fills and rotations.

- ### [Browse All Base Symbols](/alphabet/reference/)

  Search the 652 base symbols by name, symbol key, or code point. Open a form in the viewer to examine it in detail.

- ### [TrueType fonts](https://github.com/Slevinski/signwriting_2010_fonts)

  I built the ISWA 2010 fonts from Valerie Sutton’s symbols and Adam Frost’s drawings. Download the fonts and follow the installation instructions.

</section>

<section id="software">

## Software libraries

- ### Processing text

  Use [core for JavaScript](https://github.com/sutton-signwriting/core) or [core-py for Python](https://github.com/sutton-signwriting/core-py) to identify the symbols in a sign, convert between FSW and SWU, or search signed text.

- ### Rendering images

  Generate SVG or PNG images of signs with [font-ttf](https://github.com/sutton-signwriting/font-ttf) in the browser or [font-db](https://github.com/sutton-signwriting/font-db) on a Node.js server.

- ### Web components

  Add a sign or a column of signed text to a web page with the HTML elements in [sgnw-components](https://github.com/sutton-signwriting/sgnw-components).

</section>
