/*
===============================================================
 HYDROSTATIC FORCES ON SUBMERGED PLANES
 Interactive p5.js simulator

 M2036 Fundamentals of Fluid Mechanics

 Cases:
 A) Inclined plane
 B) Vertical plane
 C) Horizontal plane

 Geometries:
 - Rectangle
 - Triangle
 - Circle

 Equations based on the lecture:
 Hydrostatic forces on vertical and inclined flat surfaces

 ---------------------------------------------------------------
 GENERAL EQUATIONS

 P = P0 + rho*g*y*sin(theta)

 hc = yc*sin(theta)

 FR = (P0 + rho*g*hc)*A

 yp = yc +
      Ixx,c /
      [(yc + P0/(rho*g*sin(theta)))*A]

 If P0 = 0 gauge:

 yp = yc + Ixx,c/(yc*A)

 ---------------------------------------------------------------
 IMPORTANT:

 s = distance ALONG THE PLANE from O to the uppermost point
     of the submerged surface.

 y, yc and yp are distances ALONG THE PLANE from O.

 h and hc are VERTICAL depths.

 theta is measured from the horizontal.

 For the horizontal-plane special case:
 pressure is uniform and CP = centroid.
===============================================================
*/


// ============================================================
// TEC COLOR PALETTE
// ============================================================

const TEC_BLUE = "#0057B8";
const TEC_DEEP = "#003A70";
const TEC_NAVY = "#071F3D";

const TEC_CYAN = "#00AEEF";
const TEC_GREEN = "#00B388";

const WATER_TOP = "#DDEFFF";
const WATER_BOTTOM = "#A9D3F5";

const ORANGE = "#F5A623";
const RED = "#E63946";

const DARK = "#17212B";
const GRAY = "#687684";
const LIGHT_GRAY = "#D8E1E8";
const PANEL = "#FFFFFF";
const BG = "#F2F6F9";


// ============================================================
// GLOBAL VARIABLES
// ============================================================

let geometrySelect;
let caseSelect;

let rhoInput;
let gravityInput;
let p0Input;

let sInput;
let thetaInput;

let dimAInput;
let dimBInput;

let gaugeCheckbox;
let pressureCheckbox;
let labelsCheckbox;

let resetButton;

let activeCase = "Inclined";
let activeGeometry = "Rectangle";


// ============================================================
// SETUP
// ============================================================

function setup() {

  createCanvas(1450, 900);

  textFont("Arial");

  setupControls();
}


// ============================================================
// CREATE HTML CONTROLS
// ============================================================

function setupControls() {

  let x = 55;

  // Geometry
  geometrySelect = createSelect();

  geometrySelect.option("Rectangle");
  geometrySelect.option("Triangle");
  geometrySelect.option("Circle");

  geometrySelect.selected("Rectangle");

  geometrySelect.position(x, 157);
  geometrySelect.size(250, 34);


  // Case
  caseSelect = createSelect();

  caseSelect.option("Inclined");
  caseSelect.option("Vertical");
  caseSelect.option("Horizontal");

  caseSelect.selected("Inclined");

  caseSelect.position(x, 222);
  caseSelect.size(250, 34);


  // Fluid properties
  rhoInput = createInput("1000", "number");
  rhoInput.position(x, 314);
  rhoInput.size(245, 28);


  gravityInput = createInput("9.81", "number");
  gravityInput.position(x, 379);
  gravityInput.size(245, 28);


  p0Input = createInput("0", "number");
  p0Input.position(x, 444);
  p0Input.size(245, 28);


  // Geometry / immersion
  sInput = createInput("1.0", "number");
  sInput.position(x, 536);
  sInput.size(245, 28);


  thetaInput = createInput("45", "number");
  thetaInput.position(x, 601);
  thetaInput.size(245, 28);


  dimAInput = createInput("2.0", "number");
  dimAInput.position(x, 666);
  dimAInput.size(245, 28);


  dimBInput = createInput("3.0", "number");
  dimBInput.position(x, 731);
  dimBInput.size(245, 28);


  // Checkboxes
  gaugeCheckbox = createCheckbox(
    " Use gauge pressure (P₀ = 0)",
    true
  );

  gaugeCheckbox.position(55, 784);


  pressureCheckbox = createCheckbox(
    " Show pressure distribution",
    true
  );

  pressureCheckbox.position(55, 811);


  labelsCheckbox = createCheckbox(
    " Show dimensions",
    true
  );

  labelsCheckbox.position(55, 838);


  // Reset
  resetButton = createButton("Reset");

  resetButton.position(235, 829);
  resetButton.size(70, 30);

  resetButton.mousePressed(resetValues);


  // Styling
  let allInputs = [
    geometrySelect,
    caseSelect,
    rhoInput,
    gravityInput,
    p0Input,
    sInput,
    thetaInput,
    dimAInput,
    dimBInput
  ];

  for (let element of allInputs) {

    element.style("font-size", "14px");
    element.style("border-radius", "6px");
    element.style("border", "1px solid #b8c5d1");
    element.style("padding-left", "8px");
  }


  resetButton.style("background", TEC_BLUE);
  resetButton.style("color", "white");

  resetButton.style("border", "none");
  resetButton.style("border-radius", "6px");

  resetButton.style("font-weight", "bold");
}


// ============================================================
// DRAW
// ============================================================

function draw() {

  background(BG);

  readCase();

  drawHeader();

  drawControlPanel();

  let data = calculateHydrostatics();

  drawSimulation(data);

  drawResults(data);

  drawFooter();
}


// ============================================================
// HEADER
// ============================================================

function drawHeader() {

  noStroke();

  fill(TEC_NAVY);

  rect(0, 0, width, 78);


  fill(255);

  textStyle(BOLD);
  textSize(25);

  text(
    "HYDROSTATIC FORCES",
    45,
    34
  );


  textStyle(NORMAL);
  textSize(14);

  text(
    "Force · Centroid · Center of pressure · Submerged flat surfaces",
    45,
    58
  );


  fill(TEC_BLUE);

  rect(width - 280, 0, 280, 78);


  fill(255);

  textAlign(CENTER);

  textStyle(BOLD);
  textSize(20);

  text(
    "TEC DE MONTERREY",
    width - 140,
    32
  );


  textStyle(NORMAL);
  textSize(12);

  text(
    "M2036 Fundamentals of Fluid Mechanics",
    width - 140,
    55
  );


  textAlign(LEFT);
}


// ============================================================
// CONTROL PANEL
// ============================================================

function drawControlPanel() {

  fill(PANEL);

  stroke(LIGHT_GRAY);

  rect(
    25,
    95,
    310,
    775,
    14
  );


  fill(TEC_BLUE);

  noStroke();

  textStyle(BOLD);
  textSize(17);

  text(
    "SIMULATION PARAMETERS",
    50,
    130
  );


  drawLabel(
    "Surface geometry",
    50,
    151
  );


  drawLabel(
    "Plane orientation",
    50,
    216
  );


  // Fluid
  fill(TEC_DEEP);

  textSize(13);
  textStyle(BOLD);

  text(
    "FLUID PROPERTIES",
    50,
    290
  );


  drawLabel(
    "Density ρ [kg/m³]",
    50,
    309
  );


  drawLabel(
    "Gravity g [m/s²]",
    50,
    374
  );


  drawLabel(
    "Surface pressure P₀ [Pa]",
    50,
    439
  );


  // Geometry
  fill(TEC_DEEP);

  textSize(13);
  textStyle(BOLD);

  text(
    "GEOMETRY / POSITION",
    50,
    512
  );


  drawLabel(
    "Distance s from O [m]",
    50,
    531
  );


  drawLabel(
    "Angle θ [degrees]",
    50,
    596
  );


  activeGeometry =
    geometrySelect.value();


  if (activeGeometry === "Rectangle") {

    drawLabel(
      "Width a [m]",
      50,
      661
    );

    drawLabel(
      "Length b [m]",
      50,
      726
    );
  }


  else if (activeGeometry === "Triangle") {

    drawLabel(
      "Base a [m]",
      50,
      661
    );

    drawLabel(
      "Height b [m]",
      50,
      726
    );
  }


  else {

    drawLabel(
      "Diameter D [m]",
      50,
      661
    );

    drawLabel(
      "Not used",
      50,
      726
    );
  }
}


// ============================================================
// LABEL
// ============================================================

function drawLabel(label, x, y) {

  fill(DARK);

  noStroke();

  textStyle(NORMAL);

  textSize(12);

  text(
    label,
    x,
    y
  );
}


// ============================================================
// READ CASE
// ============================================================

function readCase() {

  activeCase =
    caseSelect.value();


  if (activeCase === "Vertical") {

    thetaInput.value(90);

    thetaInput.attribute(
      "disabled",
      ""
    );
  }


  else if (activeCase === "Horizontal") {

    thetaInput.value(0);

    thetaInput.attribute(
      "disabled",
      ""
    );
  }


  else {

    thetaInput.removeAttribute(
      "disabled"
    );
  }


  activeGeometry =
    geometrySelect.value();


  if (activeGeometry === "Circle") {

    dimBInput.attribute(
      "disabled",
      ""
    );
  }

  else {

    dimBInput.removeAttribute(
      "disabled"
    );
  }
}


// ============================================================
// HYDROSTATIC CALCULATIONS
// ============================================================

function calculateHydrostatics() {

  let rho =
    max(
      0.001,
      parseValue(
        rhoInput.value(),
        1000
      )
    );


  let g =
    max(
      0.001,
      parseValue(
        gravityInput.value(),
        9.81
      )
    );


  let P0 =
    parseValue(
      p0Input.value(),
      0
    );


  if (gaugeCheckbox.checked()) {

    P0 = 0;
  }


  let s =
    max(
      0,
      parseValue(
        sInput.value(),
        1
      )
    );


  let thetaDeg =
    parseValue(
      thetaInput.value(),
      45
    );


  if (activeCase === "Vertical") {

    thetaDeg = 90;
  }


  if (activeCase === "Horizontal") {

    thetaDeg = 0;
  }


  thetaDeg =
    constrain(
      thetaDeg,
      0,
      90
    );


  let theta =
    radians(thetaDeg);


  let a =
    max(
      0.001,
      parseValue(
        dimAInput.value(),
        2
      )
    );


  let b =
    max(
      0.001,
      parseValue(
        dimBInput.value(),
        3
      )
    );


  let A;

  let Ixc;

  let localCentroid;

  let plateLength;


  // ========================================================
  // RECTANGLE
  //
  // A = ab
  //
  // Ixx,c = a b^3 / 12
  //
  // local centroid = b/2
  // ========================================================

  if (activeGeometry === "Rectangle") {

    A =
      a * b;


    Ixc =
      a *
      pow(b, 3) /
      12;


    localCentroid =
      b / 2;


    plateLength =
      b;
  }


  // ========================================================
  // TRIANGLE
  //
  // Vertex at upper side
  // base at lower side
  //
  // A = ab/2
  //
  // Ixx,c = a b^3 / 36
  //
  // local centroid = 2b/3 from upper vertex
  // ========================================================

  else if (activeGeometry === "Triangle") {

    A =
      a *
      b /
      2;


    Ixc =
      a *
      pow(b, 3) /
      36;


    localCentroid =
      2 *
      b /
      3;


    plateLength =
      b;
  }


  // ========================================================
  // CIRCLE
  //
  // A = pi R^2
  //
  // Ixx,c = pi R^4 / 4
  //
  // local centroid = R
  //
  // ========================================================

  else {

    let D = a;

    let R =
      D / 2;


    A =
      PI *
      R *
      R;


    Ixc =
      PI *
      pow(R, 4) /
      4;


    localCentroid =
      R;


    plateLength =
      D;
  }


  // ========================================================
  // HORIZONTAL CASE
  // ========================================================

  if (activeCase === "Horizontal") {

    let h = s;

    let yc = s;

    let hc = h;


    let pressure =
      P0 +
      rho *
      g *
      h;


    let FR =
      pressure *
      A;


    let yp = yc;


    return {

      rho,
      g,
      P0,

      s,

      thetaDeg,
      theta,

      a,
      b,

      A,
      Ixc,

      localCentroid,

      plateLength,

      yc,

      hc,

      yp,

      hp: hc,

      FR,

      pressure,

      topPressure: pressure,

      bottomPressure: pressure
    };
  }


  // ========================================================
  // INCLINED / VERTICAL PLANE
  //
  // yc measured ALONG the plane from O
  // ========================================================

  let yc =
    s +
    localCentroid;


  // Equation (9)
  //
  // hc = yc sin(theta)

  let hc =
    yc *
    sin(theta);


  // Equation (10)
  //
  // FR = (P0 + rho g hc) A

  let pressure =
    P0 +
    rho *
    g *
    hc;


  let FR =
    pressure *
    A;


  // ========================================================
  // CENTER OF PRESSURE
  //
  // General expression from lecture:
  //
  // yp = yc +
  //
  // Ixx,c
  // --------------------------------------
  // [yc + P0/(rho g sin(theta))] A
  //
  // ========================================================

  let yp =
    yc;


  let sinTheta =
    sin(theta);


  if (abs(sinTheta) > 0.000001) {

    let denominator =

      (
        yc +

        P0 /
        (
          rho *
          g *
          sinTheta
        )
      )

      * A;


    if (
      abs(denominator) >
      0.0000001
    ) {

      yp =
        yc +
        Ixc /
        denominator;
    }
  }


  let hp =
    yp *
    sinTheta;


  let yTop =
    s;


  let yBottom =
    s +
    plateLength;


  let topPressure =

    P0 +

    rho *
    g *
    yTop *
    sinTheta;


  let bottomPressure =

    P0 +

    rho *
    g *
    yBottom *
    sinTheta;


  return {

    rho,
    g,
    P0,

    s,

    thetaDeg,
    theta,

    a,
    b,

    A,
    Ixc,

    localCentroid,

    plateLength,

    yc,

    hc,

    yp,

    hp,

    FR,

    pressure,

    topPressure,

    bottomPressure
  };
}


// ============================================================
// SIMULATION PANEL
// ============================================================

function drawSimulation(d) {

  const x = 360;

  const y = 95;

  const w = 715;

  const h = 775;


  fill(PANEL);

  stroke(LIGHT_GRAY);

  rect(
    x,
    y,
    w,
    h,
    14
  );


  fill(TEC_DEEP);

  noStroke();

  textStyle(BOLD);

  textSize(18);


  let title =

    activeCase +

    " plane — " +

    activeGeometry;


  text(
    title,
    x + 24,
    y + 34
  );


  textStyle(NORMAL);

  fill(GRAY);

  textSize(11);


  text(
    "Side view — geometric dimensions are automatically scaled for visualization.",
    x + 24,
    y + 55
  );


  if (activeCase === "Inclined") {

    drawInclinedCase(
      x + 20,
      y + 75,
      w - 40,
      h - 100,
      d
    );
  }


  else if (activeCase === "Vertical") {

    drawVerticalCase(
      x + 20,
      y + 75,
      w - 40,
      h - 100,
      d
    );
  }


  else {

    drawHorizontalCase(
      x + 20,
      y + 75,
      w - 40,
      h - 100,
      d
    );
  }
}


// ============================================================
// WATER BACKGROUND
// ============================================================

function drawWaterBackground(
  x,
  y,
  w,
  h,
  surfaceY
) {

  noStroke();


  for (
    let yy = surfaceY;
    yy < y + h;
    yy += 4
  ) {

    let ratio =

      map(
        yy,
        surfaceY,
        y + h,
        0,
        1
      );


    fill(
      lerpColor(
        color(WATER_TOP),
        color(WATER_BOTTOM),
        ratio
      )
    );


    rect(
      x,
      yy,
      w,
      5
    );
  }


  stroke(TEC_BLUE);

  strokeWeight(2);


  line(
    x,
    surfaceY,
    x + w,
    surfaceY
  );


  noStroke();

  fill(TEC_NAVY);

  textStyle(BOLD);

  textSize(13);


  text(
    "O",
    x + 22,
    surfaceY - 11
  );


  text(
    "P₀",
    x + w - 38,
    surfaceY - 11
  );
}


// ============================================================
// INCLINED CASE
// ============================================================

function drawInclinedCase(
  x,
  y,
  w,
  h,
  d
) {

  let surfaceY =
    y + 70;


  drawWaterBackground(
    x,
    y,
    w,
    h,
    surfaceY
  );


  let theta =
    constrain(
      d.theta,
      radians(5),
      radians(85)
    );


  // Origin O
  let Ox =
    x + 115;


  let Oy =
    surfaceY;


  // Scale along plane
  let totalLength =
    d.s +
    d.plateLength;


  let scaleFactor =

    constrain(
      330 /
      max(
        totalLength,
        1
      ),
      35,
      115
    );


  let sPixels =
    d.s *
    scaleFactor;


  let platePixels =
    d.plateLength *
    scaleFactor;


  let ux =
    cos(theta);


  let uy =
    sin(theta);


  // Point where plate begins
  let topX =
    Ox +
    sPixels *
    ux;


  let topY =
    Oy +
    sPixels *
    uy;


  let bottomX =
    topX +
    platePixels *
    ux;


  let bottomY =
    topY +
    platePixels *
    uy;


  // Extended plane line
  stroke(GRAY);

  strokeWeight(1.2);


  line(
    Ox - 35 * ux,
    Oy - 35 * uy,

    bottomX + 40 * ux,
    bottomY + 40 * uy
  );


  // Draw plate
  drawPlate(

    topX,
    topY,

    bottomX,
    bottomY
  );


  // Pressure field
  if (
    pressureCheckbox.checked()
  ) {

    drawInclinedPressureDistribution(

      topX,
      topY,

      bottomX,
      bottomY,

      theta,

      d
    );
  }


  // Centroid position
  let centroidDistance =

    d.localCentroid *
    scaleFactor;


  let Cx =

    topX +

    centroidDistance *
    ux;


  let Cy =

    topY +

    centroidDistance *
    uy;


  // CP
  let cpFromTop =

    (
      d.yp -
      d.s
    ) *
    scaleFactor;


  let CPx =

    topX +

    cpFromTop *
    ux;


  let CPy =

    topY +

    cpFromTop *
    uy;


  drawHydroPoint(
    Cx,
    Cy,
    TEC_CYAN,
    "C"
  );


  drawHydroPoint(
    CPx,
    CPy,
    RED,
    "CP"
  );


  // Resultant force
  let nx =
    -sin(theta);


  let ny =
    cos(theta);


  drawArrow(

    CPx -
    nx * 155,

    CPy -
    ny * 155,

    CPx,

    CPy,

    TEC_GREEN,

    5,

    13
  );


  drawTag(
    "Fᴿ",
    CPx - nx * 172,
    CPy - ny * 172,
    TEC_GREEN
  );


  if (
    labelsCheckbox.checked()
  ) {

    drawInclinedDimension(

      Ox,
      Oy,

      topX,
      topY,

      theta,

      "s"
    );


    drawInclinedDimension(

      Ox,
      Oy,

      Cx,
      Cy,

      theta,

      "y_c"
    );


    drawInclinedDimension(

      Ox,
      Oy,

      CPx,
      CPy,

      theta,

      "y_p"
    );


    drawVerticalDepth(

      x + 50,

      surfaceY,

      Cy,

      "h_c"
    );


    drawAngle(

      Ox,
      Oy,

      theta
    );
  }


  drawPressureLegend(

    x + w - 225,

    y + h - 105,

    d
  );
}


// ============================================================
// VERTICAL CASE
// ============================================================

function drawVerticalCase(
  x,
  y,
  w,
  h,
  d
) {

  let surfaceY =
    y + 65;


  drawWaterBackground(
    x,
    y,
    w,
    h,
    surfaceY
  );


  let Ox =
    x + 245;


  let scaleFactor =

    constrain(
      350 /
      max(
        d.s +
        d.plateLength,
        1
      ),
      35,
      120
    );


  let topY =

    surfaceY +

    d.s *
    scaleFactor;


  let bottomY =

    topY +

    d.plateLength *
    scaleFactor;


  let plateX =
    Ox;


  stroke(GRAY);

  strokeWeight(1);


  line(
    plateX,
    surfaceY,
    plateX,
    bottomY + 35
  );


  drawPlate(

    plateX,
    topY,

    plateX,
    bottomY
  );


  if (
    pressureCheckbox.checked()
  ) {

    drawVerticalPressureDistribution(

      plateX,
      topY,
      bottomY,
      d
    );
  }


  let centroidY =

    topY +

    d.localCentroid *
    scaleFactor;


  let cpY =

    surfaceY +

    d.yp *
    scaleFactor;


  drawHydroPoint(

    plateX,
    centroidY,

    TEC_CYAN,
    "C"
  );


  drawHydroPoint(

    plateX,
    cpY,

    RED,
    "CP"
  );


  drawArrow(

    plateX + 190,

    cpY,

    plateX,

    cpY,

    TEC_GREEN,

    5,

    13
  );


  drawTag(
    "Fᴿ",
    plateX + 200,
    cpY - 10,
    TEC_GREEN
  );


  if (
    labelsCheckbox.checked()
  ) {

    drawVerticalDepth(

      x + 75,
      surfaceY,
      topY,
      "s"
    );


    drawVerticalDepth(

      x + 125,
      surfaceY,
      centroidY,
      "y_c = h_c"
    );


    drawVerticalDepth(

      x + w - 100,
      surfaceY,
      cpY,
      "y_p = h_p"
    );


    drawVerticalDepth(

      plateX - 50,
      topY,
      bottomY,
      "b"
    );
  }


  drawPressureLegend(

    x + w - 225,

    y + h - 105,

    d
  );
}


// ============================================================
// HORIZONTAL CASE
// ============================================================

function drawHorizontalCase(
  x,
  y,
  w,
  h,
  d
) {

  let surfaceY =
    y + 65;


  drawWaterBackground(
    x,
    y,
    w,
    h,
    surfaceY
  );


  let hPixels =

    map(
      constrain(
        d.s,
        0,
        10
      ),
      0,
      10,
      140,
      370
    );


  let plateY =

    surfaceY +
    hPixels;


  let plateWidth =
    320;


  let left =

    x +
    w / 2 -
    plateWidth / 2;


  let right =

    left +
    plateWidth;


  stroke(ORANGE);

  strokeWeight(10);


  line(
    left,
    plateY,
    right,
    plateY
  );


  // Uniform pressure
  if (
    pressureCheckbox.checked()
  ) {

    let N = 14;


    for (
      let i = 0;
      i < N;
      i++
    ) {

      let xx =

        lerp(
          left,
          right,
          i /
          (N - 1)
        );


      drawArrow(

        xx,
        plateY - 95,

        xx,
        plateY,

        TEC_GREEN,

        1.5,

        6
      );
    }
  }


  let Cx =
    (left + right) / 2;


  drawHydroPoint(

    Cx,
    plateY,

    TEC_CYAN,
    "C = CP"
  );


  drawArrow(

    Cx,
    plateY - 165,

    Cx,
    plateY,

    TEC_GREEN,

    5,

    13
  );


  drawTag(
    "Fᴿ",
    Cx + 15,
    plateY - 150,
    TEC_GREEN
  );


  if (
    labelsCheckbox.checked()
  ) {

    drawVerticalDepth(

      x + 95,

      surfaceY,

      plateY,

      "h"
    );


    drawHorizontalDimension(

      left,

      plateY + 55,

      right,

      "a"
    );
  }


  noStroke();

  fill(TEC_NAVY);

  textStyle(BOLD);

  textSize(13);


  text(
    "Uniform pressure",
    left,
    plateY + 100
  );


  textStyle(NORMAL);

  textSize(12);


  text(
    "P = P₀ + ρgh",
    left,
    plateY + 120
  );


  text(
    "Center of pressure = centroid",
    left,
    plateY + 140
  );
}


// ============================================================
// PLATE
// ============================================================

function drawPlate(
  x1,
  y1,
  x2,
  y2
) {

  stroke("#88571F");

  strokeWeight(12);


  line(
    x1,
    y1,
    x2,
    y2
  );


  stroke(ORANGE);

  strokeWeight(7);


  line(
    x1,
    y1,
    x2,
    y2
  );
}


// ============================================================
// PRESSURE — INCLINED
// ============================================================

function drawInclinedPressureDistribution(

  x1,
  y1,

  x2,
  y2,

  theta,

  d
) {

  let N = 14;


  let nx =
    -sin(theta);


  let ny =
    cos(theta);


  let maxPressure =

    max(
      d.bottomPressure,
      d.topPressure,
      1
    );


  for (
    let i = 0;
    i < N;
    i++
  ) {

    let f =
      i /
      (N - 1);


    let px =
      lerp(
        x1,
        x2,
        f
      );


    let py =
      lerp(
        y1,
        y2,
        f
      );


    let pressure =

      lerp(
        d.topPressure,
        d.bottomPressure,
        f
      );


    let arrowLength =

      map(
        pressure,
        0,
        maxPressure,
        8,
        125
      );


    arrowLength =

      constrain(
        arrowLength,
        5,
        125
      );


    drawArrow(

      px - nx * arrowLength,
      py - ny * arrowLength,

      px,
      py,

      TEC_GREEN,

      1.5,

      6
    );
  }
}


// ============================================================
// PRESSURE — VERTICAL
// ============================================================

function drawVerticalPressureDistribution(

  x,
  topY,
  bottomY,
  d
) {

  let N = 14;


  let maxPressure =

    max(
      d.bottomPressure,
      d.topPressure,
      1
    );


  for (
    let i = 0;
    i < N;
    i++
  ) {

    let f =
      i /
      (N - 1);


    let yy =

      lerp(
        topY,
        bottomY,
        f
      );


    let pressure =

      lerp(
        d.topPressure,
        d.bottomPressure,
        f
      );


    let len =

      map(
        pressure,
        0,
        maxPressure,
        5,
        140
      );


    drawArrow(

      x + len,

      yy,

      x,

      yy,

      TEC_GREEN,

      1.5,

      6
    );
  }
}


// ============================================================
// RESULTS PANEL
// ============================================================

function drawResults(d) {

  let x = 1095;

  let y = 95;

  let w = 330;

  let h = 775;


  fill(PANEL);

  stroke(LIGHT_GRAY);

  rect(
    x,
    y,
    w,
    h,
    14
  );


  fill(TEC_BLUE);

  noStroke();

  textStyle(BOLD);

  textSize(17);


  text(
    "CALCULATED RESULTS",
    x + 22,
    y + 35
  );


  drawResultCard(

    x + 20,
    y + 58,

    w - 40,
    70,

    "Area, A",

    formatValue(
      d.A,
      "m²"
    ),

    TEC_BLUE
  );


  drawResultCard(

    x + 20,
    y + 138,

    w - 40,
    70,

    "Centroid distance, y_c",

    formatValue(
      d.yc,
      "m"
    ),

    TEC_CYAN
  );


  drawResultCard(

    x + 20,
    y + 218,

    w - 40,
    70,

    "Centroid depth, h_c",

    formatValue(
      d.hc,
      "m"
    ),

    TEC_CYAN
  );


  drawResultCard(

    x + 20,
    y + 298,

    w - 40,
    70,

    "Reaction force, Fᴿ",

    formatForce(
      d.FR
    ),

    TEC_GREEN
  );


  drawResultCard(

    x + 20,
    y + 378,

    w - 40,
    70,

    "Center of pressure, y_p",

    formatValue(
      d.yp,
      "m"
    ),

    RED
  );


  drawResultCard(

    x + 20,
    y + 458,

    w - 40,
    70,

    "Vertical CP depth, h_p",

    formatValue(
      d.hp,
      "m"
    ),

    RED
  );


  drawResultCard(

    x + 20,
    y + 538,

    w - 40,
    70,

    "Ixx,c",

    formatScientific(
      d.Ixc,
      "m⁴"
    ),

    ORANGE
  );


  // Formula card
  fill("#F5FAFF");

  stroke("#D2E6F8");

  rect(
    x + 20,
    y + 620,

    w - 40,
    125,

    10
  );


  noStroke();

  fill(TEC_DEEP);

  textStyle(BOLD);

  textSize(12);


  text(
    activeCase === "Horizontal"
      ? "SPECIAL CASE"
      : "EQUATIONS",

    x + 35,
    y + 646
  );


  fill(DARK);

  textStyle(NORMAL);

  textSize(11.5);


  if (
    activeCase === "Horizontal"
  ) {

    text(
      "P = P₀ + ρgh",
      x + 35,
      y + 670
    );


    text(
      "Fᴿ = PA",
      x + 35,
      y + 691
    );


    text(
      "CP = centroid",
      x + 35,
      y + 712
    );
  }


  else {

    text(
      "h_c = y_c sin(θ)",
      x + 35,
      y + 670
    );


    text(
      "Fᴿ = (P₀ + ρgh_c) A",
      x + 35,
      y + 691
    );


    if (
      d.P0 === 0
    ) {

      text(
        "y_p = y_c + Ixx,c /(y_c A)",
        x + 35,
        y + 712
      );
    }

    else {

      text(
        "General P₀ expression used for y_p",
        x + 35,
        y + 712
      );
    }
  }
}


// ============================================================
// RESULT CARD
// ============================================================

function drawResultCard(

  x,
  y,
  w,
  h,

  title,
  value,
  accent
) {

  noStroke();

  fill("#F8FAFC");

  rect(
    x,
    y,
    w,
    h,
    9
  );


  fill(accent);

  rect(
    x,
    y,
    6,
    h,
    9,
    0,
    0,
    9
  );


  fill(GRAY);

  textStyle(NORMAL);

  textSize(11);


  text(
    title,
    x + 18,
    y + 23
  );


  fill(TEC_NAVY);

  textStyle(BOLD);

  textSize(19);


  text(
    value,
    x + 18,
    y + 52
  );
}


// ============================================================
// PRESSURE LEGEND
// ============================================================

function drawPressureLegend(
  x,
  y,
  d
) {

  fill(
    255,
    245
  );

  stroke(LIGHT_GRAY);

  rect(
    x,
    y,
    205,
    80,
    8
  );


  noStroke();

  fill(TEC_DEEP);

  textStyle(BOLD);

  textSize(11);


  text(
    "Pressure distribution",
    x + 12,
    y + 20
  );


  textStyle(NORMAL);

  textSize(10.5);

  fill(DARK);


  text(
    "P top = " +
    formatPressure(
      d.topPressure
    ),

    x + 12,
    y + 42
  );


  text(
    "P bottom = " +
    formatPressure(
      d.bottomPressure
    ),

    x + 12,
    y + 61
  );
}


// ============================================================
// DIMENSIONS
// ============================================================

function drawVerticalDepth(

  x,

  y1,

  y2,

  label
) {

  stroke(GRAY);

  strokeWeight(1);


  line(
    x,
    y1,
    x,
    y2
  );


  line(
    x - 6,
    y1,
    x + 6,
    y1
  );


  line(
    x - 6,
    y2,
    x + 6,
    y2
  );


  drawArrow(

    x,
    y1 + 15,

    x,
    y1,

    GRAY,

    1,

    5
  );


  drawArrow(

    x,
    y2 - 15,

    x,
    y2,

    GRAY,

    1,

    5
  );


  noStroke();

  fill(DARK);

  textStyle(BOLD);

  textSize(11);


  text(
    label,
    x + 9,
    (y1 + y2) / 2
  );
}


// ============================================================
// DIMENSION ALONG INCLINED PLANE
// ============================================================

function drawInclinedDimension(

  Ox,
  Oy,

  Px,
  Py,

  theta,

  label
) {

  let nx =
    -sin(theta);


  let ny =
    cos(theta);


  let offset =
    -42;


  let x1 =
    Ox +
    nx *
    offset;


  let y1 =
    Oy +
    ny *
    offset;


  let x2 =
    Px +
    nx *
    offset;


  let y2 =
    Py +
    ny *
    offset;


  stroke(GRAY);

  strokeWeight(1);


  line(
    x1,
    y1,
    x2,
    y2
  );


  drawArrow(

    lerp(
      x1,
      x2,
      0.1
    ),

    lerp(
      y1,
      y2,
      0.1
    ),

    x1,
    y1,

    GRAY,
    1,
    5
  );


  drawArrow(

    lerp(
      x1,
      x2,
      0.9
    ),

    lerp(
      y1,
      y2,
      0.9
    ),

    x2,
    y2,

    GRAY,
    1,
    5
  );


  noStroke();

  fill(DARK);

  textStyle(BOLD);

  textSize(11);


  text(

    label,

    (
      x1 +
      x2
    ) / 2 +

    nx *
    10,

    (
      y1 +
      y2
    ) / 2 +

    ny *
    10
  );
}


// ============================================================
// HORIZONTAL DIMENSION
// ============================================================

function drawHorizontalDimension(

  x1,
  y,

  x2,

  label
) {

  stroke(GRAY);

  strokeWeight(1);


  line(
    x1,
    y,
    x2,
    y
  );


  line(
    x1,
    y - 6,
    x1,
    y + 6
  );


  line(
    x2,
    y - 6,
    x2,
    y + 6
  );


  drawArrow(

    x1 + 15,
    y,

    x1,
    y,

    GRAY,
    1,
    5
  );


  drawArrow(

    x2 - 15,
    y,

    x2,
    y,

    GRAY,
    1,
    5
  );


  noStroke();

  fill(DARK);

  textAlign(CENTER);

  textStyle(BOLD);

  textSize(11);


  text(
    label,
    (
      x1 +
      x2
    ) / 2,
    y + 19
  );


  textAlign(LEFT);
}


// ============================================================
// ANGLE
// ============================================================

function drawAngle(
  Ox,
  Oy,
  theta
) {

  noFill();

  stroke(TEC_BLUE);

  strokeWeight(2);


  arc(

    Ox,
    Oy,

    100,
    100,

    0,
    theta
  );


  noStroke();

  fill(TEC_BLUE);

  textStyle(BOLD);

  textSize(13);


  text(

    "θ",

    Ox +

    39 *
    cos(
      theta / 2
    ),

    Oy +

    39 *
    sin(
      theta / 2
    )
  );
}


// ============================================================
// POINT
// ============================================================

function drawHydroPoint(

  x,
  y,

  col,

  label
) {

  noStroke();


  fill(255);

  circle(
    x,
    y,
    18
  );


  fill(col);

  circle(
    x,
    y,
    11
  );


  drawTag(

    label,

    x + 12,

    y - 10,

    col
  );
}


// ============================================================
// TAG
// ============================================================

function drawTag(

  txt,

  x,
  y,

  col
) {

  textStyle(BOLD);

  textSize(11);


  let tw =
    textWidth(txt) +
    12;


  noStroke();

  fill(
    255,
    240
  );


  rect(
    x - 4,
    y - 14,
    tw,
    20,
    5
  );


  fill(col);


  text(
    txt,
    x + 2,
    y
  );
}


// ============================================================
// ARROW
// ============================================================

function drawArrow(

  x1,
  y1,

  x2,
  y2,

  col,

  sw,

  arrowSize
) {

  stroke(col);

  strokeWeight(sw);


  line(
    x1,
    y1,
    x2,
    y2
  );


  let angle =

    atan2(
      y2 - y1,
      x2 - x1
    );


  push();


  translate(
    x2,
    y2
  );


  rotate(angle);


  noStroke();

  fill(col);


  triangle(

    0,
    0,

    -arrowSize,
    -arrowSize * 0.55,

    -arrowSize,
    arrowSize * 0.55
  );


  pop();
}


// ============================================================
// FORMATTING
// ============================================================

function formatValue(
  value,
  unit
) {

  if (
    abs(value) >= 1000
  ) {

    return (
      value.toFixed(1) +
      " " +
      unit
    );
  }


  if (
    abs(value) >= 10
  ) {

    return (
      value.toFixed(2) +
      " " +
      unit
    );
  }


  return (
    value.toFixed(3) +
    " " +
    unit
  );
}


function formatForce(F) {

  if (
    abs(F) >= 1e6
  ) {

    return (
      (
        F /
        1e6
      ).toFixed(3) +
      " MN"
    );
  }


  if (
    abs(F) >= 1000
  ) {

    return (
      (
        F /
        1000
      ).toFixed(2) +
      " kN"
    );
  }


  return (
    F.toFixed(2) +
    " N"
  );
}


function formatPressure(P) {

  if (
    abs(P) >= 1e6
  ) {

    return (
      (
        P /
        1e6
      ).toFixed(3) +
      " MPa"
    );
  }


  if (
    abs(P) >= 1000
  ) {

    return (
      (
        P /
        1000
      ).toFixed(2) +
      " kPa"
    );
  }


  return (
    P.toFixed(1) +
    " Pa"
  );
}


function formatScientific(
  value,
  unit
) {

  return (
    value.toExponential(3) +
    " " +
    unit
  );
}


// ============================================================
// SAFE NUMBER PARSING
// ============================================================

function parseValue(
  value,
  fallback
) {

  let v =

    parseFloat(
      String(value)
      .replace(",", ".")
    );


  if (
    isNaN(v)
  ) {

    return fallback;
  }


  return v;
}


// ============================================================
// RESET
// ============================================================

function resetValues() {

  geometrySelect.selected(
    "Rectangle"
  );


  caseSelect.selected(
    "Inclined"
  );


  rhoInput.value(
    1000
  );


  gravityInput.value(
    9.81
  );


  p0Input.value(
    0
  );


  sInput.value(
    1.0
  );


  thetaInput.value(
    45
  );


  dimAInput.value(
    2.0
  );


  dimBInput.value(
    3.0
  );


  gaugeCheckbox.checked(
    true
  );


  pressureCheckbox.checked(
    true
  );


  labelsCheckbox.checked(
    true
  );
}


// ============================================================
// FOOTER
// ============================================================

function drawFooter() {

  noStroke();

  fill(TEC_NAVY);

  rect(
    0,
    height - 30,
    width,
    30
  );


  fill(255);

  textStyle(NORMAL);

  textSize(10.5);


  text(
    "Explore how geometry, depth and inclination modify the hydrostatic resultant and center of pressure.",
    40,
    height - 11
  );


  textAlign(RIGHT);


  text(
    "M2036 · Fundamentals of Fluid Mechanics",
    width - 40,
    height - 11
  );


  textAlign(LEFT);
}
