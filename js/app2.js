/* =========================================================
   HEATWAVE MONITORING DASHBOARD
   FINAL CORRECTED APPLICATION JAVASCRIPT
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const CONFIG = {

    geoserver:
        "http://localhost:8080/geoserver",

    workspace:
        "Heatwave",

    dataFolder:
        "./data/",

    startDate:
        "2026-03-01",

    endDate:
        "2026-06-30",

    defaultDate:
        "2026-03-01",

    mapCenter:
        [22.5, 79.0],

    mapZoom:
        5

};



/* =========================================================
   VARIABLE INFORMATION
========================================================= */

const VARIABLE_INFO = {

    Mx_Temp: {

        title:
            "Maximum Temperature",

        unit:
            "°C"

    },

    Mn_Temp: {

        title:
            "Minimum Temperature",

        unit:
            "°C"

    },

    Mx_Dep: {

        title:
            "Maximum Temperature Departure",

        unit:
            "°C"

    },

    Mn_Dep: {

        title:
            "Minimum Temperature Departure",

        unit:
            "°C"

    },

    RH_0830: {

        title:
            "Relative Humidity 08:30",

        unit:
            "%"

    },

    RH_1730: {

        title:
            "Relative Humidity 17:30",

        unit:
            "%"

    }

};



/* =========================================================
   HEATWAVE CRITERIA
========================================================= */

const HEATWAVE = {

    plainMinTemp:
        40,

    hillMinTemp:
        30,

    coastalMinTemp:
        37,

    departureHeatwave:
        4.5,

    departureSevere:
        6.5,

    actualHeatwave:
        45,

    actualSevere:
        47

};



/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let map = null;

let baseMap = null;

let indiaBoundary = null;

let districtBoundary = null;

let metSubdivisionBoundary = null;

let currentWmsLayer = null;

let currentGeoJSON = null;

let selectedDate =
    CONFIG.defaultDate;

let selectedDayNumber =
    1;

let selectedVariable =
    "Mx_Temp";

let heatwaveMarkers = [];

let analysisChart = null;

let legendRequestId = 0;



/* =========================================================
   START APPLICATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);



async function initializeDashboard() {

    console.log(
        "Heatwave Dashboard starting..."
    );


    initializeMap();

    initializeDatePicker();

    initializeLayerCheckboxes();

    initializeDateButtons();

    initializeMainButtons();

    initializeHeatwaveControls();

    initializeGraphs();

    setInitialUI();


    await loadDate(
        CONFIG.defaultDate
    );


    scheduleMapResize();


    window.addEventListener(
        "resize",
        scheduleMapResize
    );

}



/* =========================================================
   INITIAL MAP
========================================================= */

function initializeMap() {

    const mapElement =
        document.getElementById(
            "map"
        );


    if (!mapElement) {

        console.error(
            "Map element not found."
        );

        return;

    }


    /*
       IMPORTANT:
       Use the global map variable.
       Do NOT create another const map.
    */

    map = L.map(
        mapElement,
        {

            zoomControl:
                true,

            attributionControl:
                true,

            preferCanvas:
                false,

            zoomAnimation:
                true,

            fadeAnimation:
                false,

            markerZoomAnimation:
                false,
            wheelPxPerZoomLevel: 120,
        }
    );


    map.setView(
        CONFIG.mapCenter,
        CONFIG.mapZoom
    );


    /* =====================================================
       OPENSTREETMAP BASEMAP
    ====================================================== */

    


    /*
       Load optional boundary files.
    */

    loadBoundaryLayers();


    map.whenReady(
        () => {

            scheduleMapResize();

        }
    );

}



/* =========================================================
   OPTIONAL INDIA BOUNDARIES
========================================================= */

async function loadBoundaryLayers() {

    /*
       INDIA
    */

   /* try {

        const response =
            await fetch(
                "data/india.geojson",
                {
                    cache:
                        "default"
                }
            );


        if (response.ok) {

            const data =
                await response.json();


            indiaBoundary =
                L.geoJSON(
                    data,
                    {

                        style: {

                            color:
                                "#080606",

                            weight:
                                1.5,

                            opacity:
                                0.8,

                            fill:
                                false

                        }

                    }
                ).addTo(map);

        }

    }
    catch (error) {

        console.warn(
            "India boundary not loaded:",
            error
        );

    }

/*

    /*
       DISTRICTS
    */

    try {

        const response =
            await fetch(
                "data/dist.geojson",
                {
                    cache:
                        "default"
                }
            );


        if (response.ok) {

            const data =
                await response.json();


            districtBoundary =
                L.geoJSON(
                    data,
                    {

                        style: {

                            color:
                                "#777777",

                            weight:
                                0.5,

                            opacity:
                                0.65,

                            fill:
                                false

                        }

                    }
                ).addTo(map);

        }

    }
    catch (error) {

        console.warn(
            "District boundary not loaded:",
            error
        );

    }



    /*
       METEOROLOGICAL SUBDIVISIONS
    */

    try {

        const response =
            await fetch(
                "data/metsubdiv.geojson",
                {
                    cache:
                        "default"
                }
            );


        if (response.ok) {

            const data =
                await response.json();


            metSubdivisionBoundary =
                L.geoJSON(
                    data,
                    {

                        style: {

                            color:
                                "#080909",

                            weight:
                                1,

                            opacity:
                                0.7,

                            fill:
                                false

                        }

                    }
                ).addTo(map);

        }

    }
    catch (error) {

        console.warn(
            "Meteorological subdivision file not loaded:",
            error
        );

    }
      // MAP CLICK POPUP
     map.on("click", handleMapClick);
}
/* ============================================================
   MAP CLICK POPUP
   ============================================================ */

async function handleMapClick(e) {

  const lat = e.latlng.lat;
  const lon = e.latlng.lng;

  const popup = L.popup({
    maxWidth: 400,
    minWidth: 280
  });

  popup
    .setLatLng(e.latlng)
    .setContent(`
      <div class="map-click-popup">
        <h3>Location Information</h3>

        <p>
          <strong>Latitude:</strong>
          ${lat.toFixed(5)}
        </p>

        <p>
          <strong>Longitude:</strong>
          ${lon.toFixed(5)}
        </p>

        <hr>

        <p>Loading GeoServer information...</p>
      </div>
    `)
    .openOn(map);

  try {

    const result = await getWMSFeatureInfo(e.latlng);

    if (!result) {

      popup.setContent(`
        <div class="map-click-popup">
          <h3>Location Information</h3>

          <p>
            <strong>Latitude:</strong>
            ${lat.toFixed(5)}
          </p>

          <p>
            <strong>Longitude:</strong>
            ${lon.toFixed(5)}
          </p>

          <hr>

          <p>
            <strong>${VARIABLE_INFO[selectedVariable]?.title || "Value"}:</strong>
            No data available at this location.
          </p>
        </div>
      `);

      return;
    }

    popup.setContent(`
      <div class="map-click-popup">

        <h3>Location Information</h3>

        <p>
          <strong>Latitude:</strong>
          ${lat.toFixed(5)}
        </p>

        <p>
          <strong>Longitude:</strong>
          ${lon.toFixed(5)}
        </p>

        <hr>

        <h4>
          ${VARIABLE_INFO[selectedVariable]?.title || "Observation"}
        </h4>

        <p>
          <strong>Value:</strong>
          ${result.value}
          ${VARIABLE_INFO[selectedVariable]?.unit || ""}
        </p>

        ${
          result.station
            ? `
              <hr>

              <h4>Observing Station</h4>

              <p>
                <strong>Station:</strong>
                ${escapeHTML(result.station)}
              </p>
            `
            : ""
        }

      </div>
    `);

  } catch (error) {

    console.error("Map click error:", error);

    popup.setContent(`
      <div class="map-click-popup">

        <h3>Location Information</h3>

        <p>
          <strong>Latitude:</strong>
          ${lat.toFixed(5)}
        </p>

        <p>
          <strong>Longitude:</strong>
          ${lon.toFixed(5)}
        </p>

        <hr>

        <p class="no-data">
          Unable to retrieve GeoServer information.
        </p>

        <small>
          Check GeoServer CORS and GetFeatureInfo settings.
        </small>

      </div>
    `);
  }
}

/* ============================================================
   GEOSERVER GETFEATUREINFO
   ============================================================ */

async function getWMSFeatureInfo(latlng) {

  if (!map || !selectedVariable) {
    return null;
  }

  const layerName =
    `${CONFIG.workspace}:D${selectedDayNumber}_${selectedVariable}`;

  const bounds = map.getBounds();
  const size = map.getSize();

  const point = map.latLngToContainerPoint(
    latlng,
    map.getZoom()
  );

  const x = Math.round(point.x);
  const y = Math.round(point.y);

  const params = new URLSearchParams();

  params.set("SERVICE", "WMS");
  params.set("VERSION", "1.1.1");
  params.set("REQUEST", "GetFeatureInfo");

  params.set(
    "LAYERS",
    layerName
  );

  params.set(
    "QUERY_LAYERS",
    layerName
  );

  params.set(
    "STYLES",
    ""
  );

  params.set(
    "INFO_FORMAT",
    "application/json"
  );

  params.set(
    "FEATURE_COUNT",
    "10"
  );

  params.set(
    "SRS",
    "EPSG:4326"
  );

  params.set(
    "BBOX",
    bounds.toBBoxString()
  );

  params.set(
    "WIDTH",
    String(size.x)
  );

  params.set(
    "HEIGHT",
    String(size.y)
  );

  params.set(
    "X",
    String(x)
  );

  params.set(
    "Y",
    String(y)
  );

  const url =
    `${CONFIG.geoserver}/wms?${params.toString()}`;

  console.log(
    "GeoServer GetFeatureInfo:",
    url
  );

  const response = await fetch(
    url,
    {
      cache: "default"
    }
  );

  if (!response.ok) {
    throw new Error(
      `GeoServer HTTP ${response.status}`
    );
  }

  const data = await response.json();

  console.log(
    "GeoServer GetFeatureInfo result:",
    data
  );

  if (
    !data.features ||
    !data.features.length
  ) {
    return null;
  }

  const feature =
    data.features[0];

  const properties =
    feature.properties || {};

  /*
     GeoServer raster GetFeatureInfo may return:

     GRAY_INDEX: 43.262266...
     
     or another property depending on
     the GeoServer raster configuration.
  */

  let value = null;

  if (
    properties.GRAY_INDEX !== undefined
  ) {
    value = properties.GRAY_INDEX;
  }

  else {

    const keys =
      Object.keys(properties);

    if (keys.length > 0) {
      value =
        properties[keys[0]];
    }
  }

  let station = null;

  if (properties.Stat_Name) {
    station =
      properties.Stat_Name;
  }

  return {
    value:
      value !== null
        ? Number(value).toFixed(2)
        : "No value",

    station
  };
}
/* =========================================================
   DATE PICKER
========================================================= */

function initializeDatePicker() {

    const picker =
        document.getElementById(
            "datePicker"
        );


    if (!picker) {

        return;

    }


    picker.min =
        CONFIG.startDate;

    picker.max =
        CONFIG.endDate;

    picker.value =
        CONFIG.defaultDate;


    picker.addEventListener(
        "change",
        () => {

            if (
                picker.value
            ) {

                loadDate(
                    picker.value
                );

            }

        }
    );

}



/* =========================================================
   DATE BUTTONS
========================================================= */

function initializeDateButtons() {

    const previous =
        document.getElementById(
            "previousDate"
        );

    const next =
        document.getElementById(
            "nextDate"
        );


    if (previous) {

        previous.addEventListener(
            "click",
            () => {

                const date =
                    parseDateOnly(
                        selectedDate
                    );


                date.setDate(
                    date.getDate() - 1
                );


                const value =
                    toISODate(
                        date
                    );


                if (
                    value >=
                    CONFIG.startDate
                ) {

                    loadDate(
                        value
                    );

                }

            }
        );

    }


    if (next) {

        next.addEventListener(
            "click",
            () => {

                const date =
                    parseDateOnly(
                        selectedDate
                    );


                date.setDate(
                    date.getDate() + 1
                );


                const value =
                    toISODate(
                        date
                    );


                if (
                    value <=
                    CONFIG.endDate
                ) {

                    loadDate(
                        value
                    );

                }

            }
        );

    }

}



/* =========================================================
   MAIN BUTTONS
========================================================= */

function initializeMainButtons() {

    const indiaButton =
        document.getElementById(
            "indiaButton"
        );

    const refreshButton =
        document.getElementById(
            "refreshButton"
        );


    if (indiaButton) {

        indiaButton.addEventListener(
            "click",
            () => {

                if (!map) {

                    return;

                }


                map.setView(
                    CONFIG.mapCenter,
                    CONFIG.mapZoom,
                    {
                        animate:
                            false
                    }
                );


                scheduleMapResize();

            }
        );

    }


    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            () => {

                loadDate(
                    selectedDate,
                    true
                );

            }
        );

    }

}



/* =========================================================
   LAYER CHECKBOXES
========================================================= */

function initializeLayerCheckboxes() {

    const checkboxes =
        document.querySelectorAll(
            ".map-layer"
        );


    checkboxes.forEach(
        checkbox => {

            checkbox.addEventListener(
                "change",
                () => {

                    /*
                       Only one property
                       is displayed at a time.
                    */

                    if (
                        checkbox.checked
                    ) {

                        checkboxes.forEach(
                            other => {

                                if (
                                    other !==
                                    checkbox
                                ) {

                                    other.checked =
                                        false;

                                }

                            }
                        );

                    }


                    /*
                       If user unchecks everything,
                       restore Maximum Temperature.
                    */

                    const selected =
                        document.querySelector(
                            ".map-layer:checked"
                        );


                    if (!selected) {

                        const max =
                            document.querySelector(
                                '[data-variable="Mx_Temp"]'
                            );


                        if (max) {

                            max.checked =
                                true;

                        }

                    }


                    updateSelectedLayer();

                }
            );

        }
    );

}



/* =========================================================
   GET SELECTED VARIABLE
========================================================= */

function getSelectedVariable() {

    const checkbox =
        document.querySelector(
            ".map-layer:checked"
        );


    return checkbox
        ? checkbox.dataset.variable
        : null;

}



/* =========================================================
   UPDATE SELECTED WMS
========================================================= */

function updateSelectedLayer() {

    if (!map) {

        return;

    }


    /*
       Remove old WMS.
    */

    if (
        currentWmsLayer &&
        map.hasLayer(
            currentWmsLayer
        )
    ) {

        map.removeLayer(
            currentWmsLayer
        );

    }


    currentWmsLayer =
        null;


    selectedVariable =
        getSelectedVariable();


    if (!selectedVariable) {

        updateMapTitle(
            null
        );

        updateLegend(
            null
        );

        return;

    }


    const layerName =
        getWmsLayerName(
            selectedVariable
        );


    console.log(
        "Loading WMS:",
        layerName
    );


    /*
       IMPORTANT:
       GeoServer WMS remains transparent,
       so the OSM basemap remains visible.
    */

    currentWmsLayer =
        L.tileLayer.wms(
            `${CONFIG.geoserver}/wms`,
            {

                layers:
                    layerName,

                format:
                    "image/png",

                transparent:
                    true,

                version:
                    "1.1.1",

                opacity:
                    0.85,

                tiled:
                    true,
                
                

                attribution:
                    "GeoServer WMS"

            }
        );


    currentWmsLayer.on(
        "tileerror",
        error => {

            console.error(
                "GeoServer WMS error:",
                layerName,
                error
            );


            setStatus(
                `GeoServer WMS failed: ${layerName}`,
                "error"
            );

        }
    );


    currentWmsLayer.on(
        "load",
        () => {

            setStatus(
                `GeoServer layer loaded: ${layerName}`,
                "success"
            );

        }
    );


    currentWmsLayer.addTo(map);


    updateMapTitle(
        selectedVariable
    );


    updateLegend(
        selectedVariable
    );


    scheduleMapResize();

}



/* =========================================================
   WMS LAYER NAME
========================================================= */

function getWmsLayerName(
    variable
) {

    return (
        `${CONFIG.workspace}:` +
        `D${selectedDayNumber}_` +
        `${variable}`
    );

}



/* =========================================================
   UPDATE MAP TITLE
========================================================= */

function updateMapTitle(
    variable
) {

    const title =
        document.getElementById(
            "mapTitle"
        );


    if (!title) {

        return;

    }


    if (
        variable &&
        VARIABLE_INFO[
            variable
        ]
    ) {

        title.textContent =
            VARIABLE_INFO[
                variable
            ].title;

    }
    else {

        title.textContent =
            "No map layer selected";

    }

}



/* =========================================================
   GEOSERVER LEGEND
========================================================= */

function updateLegend(
    variable
) {

    const image =
        document.getElementById(
            "geoserverLegend"
        );

    const fallback =
        document.getElementById(
            "legendFallback"
        );

    const title =
        document.getElementById(
            "legendTitle"
        );


    if (
        !image ||
        !fallback ||
        !title
    ) {

        console.error(
            "Legend HTML elements missing."
        );

        return;

    }


    legendRequestId++;

    const requestId =
        legendRequestId;


    if (
        !variable ||
        !VARIABLE_INFO[
            variable
        ]
    ) {

        title.textContent =
            "LEGEND";


        image.removeAttribute(
            "src"
        );


        image.style.display =
            "none";


        fallback.textContent =
            "Select a map property.";


        fallback.style.display =
            "flex";


        return;

    }


    title.textContent =
        VARIABLE_INFO[
            variable
        ].title;


    const layerName =
        getWmsLayerName(
            variable
        );


    /*
       GeoServer creates the legend
       using the exact style assigned
       to the WMS layer.
    */

    const params =
        new URLSearchParams();


    params.set(
        "service",
        "WMS"
    );


    params.set(
        "version",
        "1.1.1"
    );


    params.set(
        "request",
        "GetLegendGraphic"
    );


    params.set(
        "format",
        "image/png"
    );


    params.set(
        "layer",
        layerName
    );


    params.set(
        "transparent",
        "true"
    );


    params.set(
        "legend_options",
        "fontAntiAliasing:true;fontSize:12;forceLabels:on"
    );


    const legendURL =
        `${CONFIG.geoserver}/wms?${params.toString()}`;


    console.log(
        "GeoServer legend URL:",
        legendURL
    );


    image.onload =
        () => {

            if (
                requestId !==
                legendRequestId
            ) {

                return;

            }


            image.style.display =
                "block";


            fallback.style.display =
                "none";

        };


    image.onerror =
        () => {

            if (
                requestId !==
                legendRequestId
            ) {

                return;

            }


            image.style.display =
                "none";


            fallback.textContent =
                `GeoServer legend unavailable for ${layerName}`;


            fallback.style.display =
                "flex";


            console.error(
                "Legend failed:",
                legendURL
            );

        };


    fallback.style.display =
        "none";


    image.style.display =
        "block";


    image.src =
        `${legendURL}&_=${Date.now()}`;

}



/* =========================================================
   DATE LOADING
========================================================= */

async function loadDate(
    dateString,
    forceRefresh = false
) {

    if (!dateString) {

        return;

    }


    if (
        dateString <
        CONFIG.startDate ||
        dateString >
        CONFIG.endDate
    ) {

        return;

    }


    selectedDate =
        dateString;


    selectedDayNumber =
        getDayNumber(
            dateString
        );


    updateDateLabels();

    updateDateButtons();


    clearHeatwaveMarkers();

    updateHeatwaveCount(
        0
    );


    await loadDailyJSON(
        dateString,
        forceRefresh
    );


    updateSelectedLayer();


    updateHeatwaveLocations();


    scheduleMapResize();

}



/* =========================================================
   DAILY JSON FILE NAME
========================================================= */

function getJSONFileName(
    dateString
) {

    const date =
        parseDateOnly(
            dateString
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const year =
        date.getFullYear();


    return (
        `Observed_Stations(` +
        `${day}-${month}-${year}` +
        `).json`
    );

}



/* =========================================================
   LOAD DAILY JSON
========================================================= */

async function loadDailyJSON(
    dateString,
    forceRefresh = false
) {

    setStatus(
        "Loading daily observations...",
        "loading"
    );


    const fileName =
        getJSONFileName(
            dateString
        );


    let url =
        CONFIG.dataFolder +
        encodeURIComponent(
            fileName
        );


    if (forceRefresh) {

        url +=
            `?t=${Date.now()}`;

    }


    console.log(
        "Loading data:",
        url
    );


    try {

        const response =
            await fetch(
                url,
                {
                    cache:
                        "default"
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        if (
            !data ||
            !Array.isArray(
                data.features
            )
        ) {

            throw new Error(
                "Invalid GeoJSON FeatureCollection"
            );

        }


        currentGeoJSON =
            data;


        updateStatistics(
            data.features
        );


        setText(
            "stationStatus",
            `${data.features.length} observing stations`
        );


        setStatus(
            `${data.features.length} observing stations loaded`,
            "success"
        );

    }
    catch (error) {

        console.error(
            "Daily JSON error:",
            error
        );


        currentGeoJSON =
            null;


        clearStatistics();


        setText(
            "stationStatus",
            "0 stations"
        );


        setStatus(
            `Data file not loaded: ${error.message}`,
            "error"
        );

    }

}



/* =========================================================
   DATE LABELS
========================================================= */

function updateDateLabels() {

    const formatted =
        formatDate(
            selectedDate
        );


    setText(
        "selectedDateText",
        formatted
    );


    setText(
        "statisticsDate",
        formatted
    );


    setText(
        "mapSubtitle",
        formatted
    );


    setText(
        "dayNumberText",
        `D${selectedDayNumber}`
    );


    const picker =
        document.getElementById(
            "datePicker"
        );


    if (picker) {

        picker.value =
            selectedDate;

    }

}



/* =========================================================
   DATE BUTTON STATE
========================================================= */

function updateDateButtons() {

    const previous =
        document.getElementById(
            "previousDate"
        );

    const next =
        document.getElementById(
            "nextDate"
        );


    if (previous) {

        previous.disabled =
            selectedDate ===
            CONFIG.startDate;

    }


    if (next) {

        next.disabled =
            selectedDate ===
            CONFIG.endDate;

    }

}



/* =========================================================
   STATISTICS
========================================================= */

function updateStatistics(
    features
) {

    setText(
        "totalStations",
        features.length
    );


    displayStatistic(
        "maxTemp",
        calculateExtreme(
            features,
            "Mx_Temp"
        ),
        "°C"
    );


    displayStatistic(
        "minTemp",
        calculateExtreme(
            features,
            "Mn_Temp"
        ),
        "°C"
    );


    displayStatistic(
        "maxTempDep",
        calculateExtreme(
            features,
            "Mx_Dep"
        ),
        "°C"
    );


    displayStatistic(
        "minTempDep",
        calculateExtreme(
            features,
            "Mn_Dep"
        ),
        "°C"
    );


    displayStatistic(
        "rh0830",
        calculateExtreme(
            features,
            "RH_0830"
        ),
        "%"
    );


    displayStatistic(
        "rh1730",
        calculateExtreme(
            features,
            "RH_1730"
        ),
        "%"
    );

}



/* =========================================================
   CALCULATE EXTREME VALUES
========================================================= */

function calculateExtreme(
    features,
    variable
) {

    const values = [];


    features.forEach(
        feature => {

            const properties =
                feature.properties ||
                {};


            const value =
                getVariableValue(
                    properties,
                    variable
                );


            if (
                !Number.isFinite(
                    value
                )
            ) {

                return;

            }


            const station =
                cleanStationName(
                    properties.Stat_Name ??
                    properties.Station ??
                    properties.Station_Name ??
                    properties.station
                );


            values.push({

                value:
                    value,

                station:
                    station

            });

        }
    );


    if (
        values.length === 0
    ) {

        return null;

    }


    let lowest =
        values[0];

    let highest =
        values[0];


    values.forEach(
        item => {

            if (
                item.value <
                lowest.value
            ) {

                lowest =
                    item;

            }


            if (
                item.value >
                highest.value
            ) {

                highest =
                    item;

            }

        }
    );


    return {

        lowest:
            lowest,

        highest:
            highest

    };

}



/* =========================================================
   VARIABLE FIELD RESOLUTION
========================================================= */

function getVariableValue(
    properties,
    variable
) {

    if (!properties) {

        return NaN;

    }


    const suffixMap = {

        Mx_Temp:
            "Mx_Temp",

        Mn_Temp:
            "Mn_Temp",

        Mx_Dep:
            "Mx_Dep",

        Mn_Dep:
            "Mn_Dep",

        RH_0830:
            "RH_0830",

        RH_1730:
            "RH_1730"

    };


    const suffix =
        suffixMap[
            variable
        ];


    if (!suffix) {

        return NaN;

    }


    /*
       First try selected day.

       Example:
       D15_Mx_Temp
    */

    const selectedField =
        `D${selectedDayNumber}_${suffix}`;


    if (
        Object.prototype.hasOwnProperty.call(
            properties,
            selectedField
        )
    ) {

        const value =
            toNumber(
                properties[
                    selectedField
                ]
            );


        if (
            Number.isFinite(
                value
            ) &&
            !isMissingValue(
                value
            )
        ) {

            return value;

        }

    }


    /*
       Most daily JSON files use D1
       for the observation in that file.
    */

    const dailyField =
        `D1_${suffix}`;


    if (
        Object.prototype.hasOwnProperty.call(
            properties,
            dailyField
        )
    ) {

        const value =
            toNumber(
                properties[
                    dailyField
                ]
            );


        if (
            Number.isFinite(
                value
            ) &&
            !isMissingValue(
                value
            )
        ) {

            return value;

        }

    }


    /*
       Finally search any D<number>
       field.
    */

    const regex =
        new RegExp(
            `^D\\d+_${suffix}$`,
            "i"
        );


    const fields =
        Object.keys(
            properties
        )
        .filter(
            key =>
                regex.test(
                    key
                )
        )
        .sort(
            (a, b) => {

                const aNum =
                    Number(
                        a.match(
                            /^D(\d+)_/i
                        )[1]
                    );


                const bNum =
                    Number(
                        b.match(
                            /^D(\d+)_/i
                        )[1]
                    );


                return (
                    bNum -
                    aNum
                );

            }
        );


    for (
        const field
        of fields
    ) {

        const value =
            toNumber(
                properties[
                    field
                ]
            );


        if (
            Number.isFinite(
                value
            ) &&
            !isMissingValue(
                value
            )
        ) {

            return value;

        }

    }


    return NaN;

}



/* =========================================================
   DISPLAY STATISTIC
========================================================= */

function displayStatistic(
    elementId,
    statistic,
    unit
) {

    const element =
        document.getElementById(
            elementId
        );


    if (!element) {

        return;

    }


    if (!statistic) {

        element.innerHTML =
            `<span class="no-data">
                No data available
            </span>`;

        return;

    }


    element.innerHTML = `

        <div class="stat-row">

            <span class="stat-label">
                Highest
            </span>

            <strong>
                ${formatNumber(
                    statistic.highest.value
                )}
                ${unit}
            </strong>

            <small>
                ${escapeHTML(
                    statistic.highest.station
                )}
            </small>

        </div>


        <div class="stat-row">

            <span class="stat-label">
                Lowest
            </span>

            <strong>
                ${formatNumber(
                    statistic.lowest.value
                )}
                ${unit}
            </strong>

            <small>
                ${escapeHTML(
                    statistic.lowest.station
                )}
            </small>

        </div>

    `;

}



/* =========================================================
   CLEAR STATISTICS
========================================================= */

function clearStatistics() {

    setText(
        "totalStations",
        "--"
    );


    [
        "maxTemp",
        "minTemp",
        "maxTempDep",
        "minTempDep",
        "rh0830",
        "rh1730"
    ]
    .forEach(
        id => {

            const element =
                document.getElementById(
                    id
                );


            if (element) {

                element.innerHTML =
                    `<span class="no-data">
                        No data available
                    </span>`;

            }

        }
    );

}



/* =========================================================
   HEATWAVE CONTROLS
========================================================= */

function initializeHeatwaveControls() {

    const heatwave =
        document.getElementById(
            "heatwaveToggle"
        );


    const severe =
        document.getElementById(
            "severeHeatwaveToggle"
        );


    if (heatwave) {

        heatwave.addEventListener(
            "change",
            updateHeatwaveLocations
        );

    }


    if (severe) {

        severe.addEventListener(
            "change",
            updateHeatwaveLocations
        );

    }

}



/* =========================================================
   UPDATE HEATWAVE LOCATIONS
========================================================= */

function updateHeatwaveLocations() {

    clearHeatwaveMarkers();


    if (
        !currentGeoJSON ||
        !Array.isArray(
            currentGeoJSON.features
        )
    ) {

        updateHeatwaveCount(
            0
        );

        return;

    }


    const heatwaveToggle =
        document.getElementById(
            "heatwaveToggle"
        );


    const severeToggle =
        document.getElementById(
            "severeHeatwaveToggle"
        );


    const heatwaveOn =
        heatwaveToggle
            ? heatwaveToggle.checked
            : false;


    const severeOn =
        severeToggle
            ? severeToggle.checked
            : false;


    if (
        !heatwaveOn &&
        !severeOn
    ) {

        updateHeatwaveCount(
            0
        );

        return;

    }


    let count = 0;


    currentGeoJSON.features.forEach(
        feature => {

            const category =
                classifyHeatwave(
                    feature
                );


            /*
               Normal Heatwave button
               shows ONLY heatwave.
            */

            if (
                heatwaveOn &&
                category ===
                    "heatwave"
            ) {

                addHeatwaveMarker(
                    feature,
                    "heatwave"
                );

                count++;

            }


            /*
               Severe Heatwave button
               shows ONLY severe heatwave.
            */

            if (
                severeOn &&
                category ===
                    "severe"
            ) {

                addHeatwaveMarker(
                    feature,
                    "severe"
                );

                count++;

            }

        }
    );


    updateHeatwaveCount(
        count
    );

}



/* =========================================================
   CLASSIFY HEATWAVE
========================================================= */

function classifyHeatwave(
    feature
) {

    const properties =
        feature.properties ||
        {};


    /*
       If your GeoJSON already contains
       an explicit heatwave status,
       use it first.
    */

    const explicit =
        parseStatus(
            properties.HW_Status ??
            properties.Heatwave_Status ??
            properties.Heat_Wave ??
            properties.Heatwave ??
            properties.Heatwave_Category ??
            properties.Warning
        );


    if (explicit) {

        return explicit;

    }


    /*
       Otherwise calculate from:
       Maximum Temperature
       Maximum Temperature Departure
       Station type.
    */

    const temp =
        getVariableValue(
            properties,
            "Mx_Temp"
        );


    const dep =
        getVariableValue(
            properties,
            "Mx_Dep"
        );


    if (
        !Number.isFinite(
            temp
        )
    ) {

        return "normal";

    }


    const stationType =
        getStationType(
            properties
        );


    const isHill =
        stationType ===
        "hill";


    const isCoastal =
        stationType ===
        "coastal";


    /*
       SEVERE:
       actual temperature
    */

    if (
        temp >=
        HEATWAVE.actualSevere
    ) {

        return "severe";

    }


    /*
       SEVERE:
       departure >= 6.5
    */

    if (
        Number.isFinite(dep) &&
        dep >=
            HEATWAVE.departureSevere
    ) {

        if (
            isCoastal &&
            temp >=
                HEATWAVE.coastalMinTemp
        ) {

            return "severe";

        }


        if (
            isHill &&
            temp >=
                HEATWAVE.hillMinTemp
        ) {

            return "severe";

        }


        if (
            !isCoastal &&
            !isHill &&
            temp >=
                HEATWAVE.plainMinTemp
        ) {

            return "severe";

        }

    }


    /*
       HEATWAVE:
       actual temperature >= 45
    */

    if (
        temp >=
        HEATWAVE.actualHeatwave
    ) {

        return "heatwave";

    }


    /*
       HEATWAVE:
       departure >= 4.5
    */

    if (
        Number.isFinite(dep) &&
        dep >=
            HEATWAVE.departureHeatwave
    ) {

        if (
            isCoastal &&
            temp >=
                HEATWAVE.coastalMinTemp
        ) {

            return "heatwave";

        }


        if (
            isHill &&
            temp >=
                HEATWAVE.hillMinTemp
        ) {

            return "heatwave";

        }


        if (
            !isCoastal &&
            !isHill &&
            temp >=
                HEATWAVE.plainMinTemp
        ) {

            return "heatwave";

        }

    }


    return "normal";

}



/* =========================================================
   STATION TYPE
========================================================= */

function getStationType(
    properties
) {

    const possible = [

        properties.Station_Type,

        properties.StationType,

        properties.Station_Class,

        properties.Category,

        properties.Type,

        properties.Terrain,

        properties.Terrain_Type

    ];


    const value =
        possible.find(
            item =>
                item !== null &&
                item !== undefined &&
                String(item).trim() !== ""
        );


    const text =
        String(
            value ||
            "plain"
        ).toLowerCase();


    if (
        text.includes(
            "coast"
        ) ||
        text.includes(
            "sea"
        )
    ) {

        return "coastal";

    }


    if (
        text.includes(
            "hill"
        ) ||
        text.includes(
            "hilly"
        ) ||
        text.includes(
            "mountain"
        )
    ) {

        return "hill";

    }


    return "plain";

}



/* =========================================================
   PARSE EXPLICIT STATUS
========================================================= */

function parseStatus(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return null;

    }


    if (
        typeof value ===
        "number"
    ) {

        if (
            value >= 2
        ) {

            return "severe";

        }


        if (
            value === 1
        ) {

            return "heatwave";

        }


        return null;

    }


    const text =
        String(value)
            .trim()
            .toLowerCase();


    if (
        text.includes(
            "severe"
        ) ||
        text === "2" ||
        text === "shw"
    ) {

        return "severe";

    }


    if (
        text.includes(
            "heatwave"
        ) ||
        text.includes(
            "heat wave"
        ) ||
        text === "1" ||
        text === "hw"
    ) {

        return "heatwave";

    }


    return null;

}



/* =========================================================
   ADD HEATWAVE MARKER
========================================================= */

function addHeatwaveMarker(
    feature,
    category
) {

    const properties =
        feature.properties ||
        {};


    const coordinates =
        getFeatureCoordinates(
            feature
        );


    if (!coordinates) {

        return;

    }


    const temp =
        getVariableValue(
            properties,
            "Mx_Temp"
        );


    const dep =
        getVariableValue(
            properties,
            "Mx_Dep"
        );


    // Use the two supplied thermometer images for the map markers.
    const marker = category === "severe"
        ? L.marker([coordinates.lat, coordinates.lon], {
            icon: L.icon({
                iconUrl: "severehw.svg",
                iconSize: [30, 30],
                iconAnchor: [15, 26],
                popupAnchor: [0, -25],
                className: "severe-heatwave-svg-marker"
            }),
            title: "Severe Heatwave"
        })
        : L.marker([coordinates.lat, coordinates.lon], {
            icon: L.icon({
                iconUrl: "heatwave.png",
                iconSize: [30, 30],
                iconAnchor: [15, 26],
                popupAnchor: [0, -25],
                className: "heatwave-png-marker"
            }),
            title: "Heatwave"
        });


    const station =
        cleanStationName(
            properties.Stat_Name ??
            properties.Station ??
            properties.Station_Name ??
            properties.station
        );


    marker.bindPopup(`

        <div class="heatwave-popup">

            <h4>
                ${escapeHTML(
                    station
                )}
            </h4>

            <p>
                <strong>
                    Condition:
                </strong>

                ${
                    category ===
                    "severe"
                        ? "Severe Heatwave"
                        : "Heatwave"
                }
            </p>

            <p>
                <strong>
                    Maximum Temperature:
                </strong>

                ${
                    Number.isFinite(
                        temp
                    )
                    ? formatNumber(
                        temp
                    ) + " °C"
                    : "--"
                }
            </p>

            <p>
                <strong>
                    Maximum Temperature Departure:
                </strong>

                ${
                    Number.isFinite(
                        dep
                    )
                    ? formatNumber(
                        dep
                    ) + " °C"
                    : "--"
                }
            </p>

        </div>

    `);


    marker.addTo(
        map
    );


    heatwaveMarkers.push(
        marker
    );

}



/* =========================================================
   GET FEATURE COORDINATES
========================================================= */

function getFeatureCoordinates(
    feature
) {

    const geometry =
        feature.geometry;


    /*
       GeoJSON Point.
    */

    if (
        geometry &&
        geometry.type ===
            "Point" &&
        Array.isArray(
            geometry.coordinates
        ) &&
        geometry.coordinates.length >= 2
    ) {

        const lon =
            Number(
                geometry.coordinates[0]
            );


        const lat =
            Number(
                geometry.coordinates[1]
            );


        if (
            Number.isFinite(lat) &&
            Number.isFinite(lon)
        ) {

            return {

                lat:
                    lat,

                lon:
                    lon

            };

        }

    }


    /*
       Latitude / longitude properties.
    */

    const properties =
        feature.properties ||
        {};


    const lat =
        toNumber(
            properties.Latitude ??
            properties.latitude ??
            properties.LATITUDE ??
            properties.Lat ??
            properties.lat
        );


    const lon =
        toNumber(
            properties.Longitude ??
            properties.longitude ??
            properties.LONGITUDE ??
            properties.Lon ??
            properties.lon
        );


    if (
        Number.isFinite(lat) &&
        Number.isFinite(lon)
    ) {

        return {

            lat:
                lat,

            lon:
                lon

        };

    }


    return null;

}



/* =========================================================
   CLEAR HEATWAVE MARKERS
========================================================= */

function clearHeatwaveMarkers() {

    heatwaveMarkers.forEach(
        marker => {

            if (
                map &&
                map.hasLayer(
                    marker
                )
            ) {

                map.removeLayer(
                    marker
                );

            }

        }
    );


    heatwaveMarkers =
        [];

}



/* =========================================================
   HEATWAVE COUNT
========================================================= */

function updateHeatwaveCount(
    count
) {

    const element =
        document.getElementById(
            "heatwaveCount"
        );


    if (!element) {

        return;

    }


    element.textContent =
        `${count} location${
            count === 1
                ? ""
                : "s"
        }`;

}



/* =========================================================
   GRAPHICAL ANALYSIS
========================================================= */

/* =========================================================
   GRAPHICAL ANALYSIS - STATION WISE
========================================================= */

function initializeGraphs() {

    const modal =
        document.getElementById("graphsModal");

    const openButton =
        document.getElementById("graphsButton");

    const closeButton =
        document.getElementById("closeGraphs");

    const generateButton =
        document.getElementById("generateGraph");
    
    const stationSearch =
    document.getElementById(
        "graphStationSearch"
    );

const stationSelect =
    document.getElementById(
        "graphStation"
    );


if (
    stationSearch &&
    stationSelect
) {

    stationSearch.addEventListener(
        "input",
        function () {

            filterGraphStations(
                stationSearch.value
            );

        }
    );

}


    /* -----------------------------------------
       OPEN GRAPHICAL ANALYSIS
    ----------------------------------------- */

    if (openButton && modal) {

        openButton.addEventListener(
            "click",
            function () {

                modal.classList.remove("hidden");

                document.body.classList.add(
                    "modal-open"
                );

                populateGraphStations();

                setGraphDefaultDates();

                setTimeout(
                    function () {

                        if (analysisChart) {
                            analysisChart.resize();
                        }

                    },
                    100
                );

            }
        );
    }


    /* -----------------------------------------
       CLOSE GRAPHICAL ANALYSIS
    ----------------------------------------- */

    if (closeButton && modal) {

        closeButton.addEventListener(
            "click",
            function () {

                modal.classList.add("hidden");

                document.body.classList.remove(
                    "modal-open"
                );

            }
        );
    }


    /* -----------------------------------------
       CLOSE WHEN CLICKING OUTSIDE
    ----------------------------------------- */

    if (modal) {

        modal.addEventListener(
            "click",
            function (event) {

                if (event.target === modal) {

                    modal.classList.add("hidden");

                    document.body.classList.remove(
                        "modal-open"
                    );

                }

            }
        );
    }


    /* -----------------------------------------
       GENERATE GRAPH
    ----------------------------------------- */

    if (generateButton) {

        generateButton.addEventListener(
            "click",
            generateStationGraph
        );

    }

}


/* =========================================================
   SET DEFAULT GRAPH DATES
========================================================= */

function setGraphDefaultDates() {

    const startInput =
        document.getElementById("graphStart");

    const endInput =
        document.getElementById("graphEnd");


    if (!startInput || !endInput) {
        return;
    }


    startInput.min =
        CONFIG.startDate;

    startInput.max =
        CONFIG.endDate;

    endInput.min =
        CONFIG.startDate;

    endInput.max =
        CONFIG.endDate;


    if (!startInput.value) {

        startInput.value =
            selectedDate ||
            CONFIG.startDate;

    }


    if (!endInput.value) {

        endInput.value =
            selectedDate ||
            CONFIG.startDate;

    }

}


/* =========================================================
   POPULATE STATIONS
========================================================= */

function populateGraphStations() {

    const stationSelect =
        document.getElementById("graphStation");


    if (!stationSelect) {
        console.error(
            "graphStation select not found."
        );

        return;
    }


    if (
        !currentGeoJSON ||
        !Array.isArray(
            currentGeoJSON.features
        )
    ) {

        console.warn(
            "No station GeoJSON available."
        );

        return;
    }


    stationSelect.innerHTML =
        '<option value="">Select Station</option>';


    const stations = [];

    const seen =
        new Set();


    currentGeoJSON.features.forEach(
        function (feature) {

            const properties =
                feature.properties || {};


            const code =
                properties.Stat_Code ??
                properties.Station_Code ??
                properties.station_code ??
                "";


            const name =
                properties.Stat_Name ??
                properties.Station ??
                properties.Station_Name ??
                properties.station ??
                "";


            const cleanCode =
                String(code).trim();

            const cleanName =
                String(name).trim();


            if (
                !cleanCode &&
                !cleanName
            ) {
                return;
            }


            const key =
                cleanCode ||
                cleanName;


            if (seen.has(key)) {
                return;
            }


            seen.add(key);


            stations.push({

                code:
                    cleanCode,

                name:
                    cleanName ||
                    cleanCode

            });

        }
    );


    stations.sort(
        function (a, b) {

            return a.name.localeCompare(
                b.name
            );

        }
    );


    stations.forEach(
        function (station) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                station.code ||
                station.name;


            option.textContent =
                station.name +
                (
                    station.code
                        ? " (" +
                          station.code +
                          ")"
                        : ""
                );


            stationSelect.appendChild(
                option
            );

        }
    );


    console.log(
        "Graph stations loaded:",
        stations.length
    );

}
/* =========================================================
   FILTER STATIONS BY SEARCH
========================================================= */

function filterGraphStations(
    searchText
) {

    const stationSelect =
        document.getElementById(
            "graphStation"
        );


    if (!stationSelect) {
        return;
    }


    const search =
        String(searchText)
            .trim()
            .toLowerCase();


    /*
       If search is empty,
       show all stations.
    */

    if (!search) {

        populateGraphStations();

        return;

    }


    if (
        !currentGeoJSON ||
        !Array.isArray(
            currentGeoJSON.features
        )
    ) {

        return;

    }


    stationSelect.innerHTML =
        '<option value="">Select Station</option>';


    const seen =
        new Set();


    currentGeoJSON.features.forEach(
        function (feature) {

            const properties =
                feature.properties || {};


            const code =
                String(
                    properties.Stat_Code ??
                    properties.Station_Code ??
                    properties.station_code ??
                    ""
                ).trim();


            const name =
                String(
                    properties.Stat_Name ??
                    properties.Station ??
                    properties.Station_Name ??
                    properties.station ??
                    ""
                ).trim();


            const searchableText =
                (
                    name +
                    " " +
                    code
                )
                .toLowerCase();


            /*
               Check station name OR station code
            */

            if (
                !searchableText.includes(
                    search
                )
            ) {

                return;

            }


            const key =
                code ||
                name;


            if (seen.has(key)) {

                return;

            }


            seen.add(key);


            const option =
                document.createElement(
                    "option"
                );


            option.value =
                code ||
                name;


            option.textContent =
                name +
                (
                    code
                        ? ` (${code})`
                        : ""
                );


            stationSelect.appendChild(
                option
            );

        }
    );


    console.log(
        "Station search:",
        search,
        "Results:",
        stationSelect.options.length - 1
    );

}


/* =========================================================
   FIND STATION
========================================================= */

function findStationFeature(
    data,
    stationValue
) {

    if (
        !data ||
        !Array.isArray(
            data.features
        )
    ) {

        return null;

    }


    const wanted =
        String(
            stationValue
        ).trim()
        .toLowerCase();


    return data.features.find(
        function (feature) {

            const properties =
                feature.properties || {};


            const code =
                String(
                    properties.Stat_Code ??
                    properties.Station_Code ??
                    properties.station_code ??
                    ""
                )
                .trim()
                .toLowerCase();


            const name =
                String(
                    properties.Stat_Name ??
                    properties.Station ??
                    properties.Station_Name ??
                    properties.station ??
                    ""
                )
                .trim()
                .toLowerCase();


            return (
                code === wanted ||
                name === wanted
            );

        }
    ) || null;

}


/* =========================================================
   GET OBSERVED VALUE
========================================================= */

function getObservedValueForGraph(
    properties,
    variable,
    dayNumber
) {

    if (!properties) {
        return null;
    }


    const suffix =
        variable;


    /*
       IMPORTANT:

       Every dated JSON file contains
       the observed/current-day value
       under D1_...

       Therefore D1 must be checked FIRST.
    */

    const d1Field =
        `D1_${suffix}`;


    if (
        properties[d1Field] !== undefined &&
        properties[d1Field] !== null &&
        properties[d1Field] !== ""
    ) {

        const value =
            Number(
                properties[d1Field]
            );


        if (
            Number.isFinite(value)
        ) {

            return value;

        }

    }


    /*
       Fallback to D(dayNumber)
    */

    const selectedField =
        `D${dayNumber}_${suffix}`;


    if (
        properties[selectedField] !== undefined &&
        properties[selectedField] !== null &&
        properties[selectedField] !== ""
    ) {

        const value =
            Number(
                properties[selectedField]
            );


        if (
            Number.isFinite(value)
        ) {

            return value;

        }

    }


    /*
       Final fallback
    */

    if (
        properties[suffix] !== undefined
    ) {

        const value =
            Number(
                properties[suffix]
            );


        if (
            Number.isFinite(value)
        ) {

            return value;

        }

    }


    return null;

}


/* =========================================================
   GET DAY NUMBER
========================================================= */

function getGraphDayNumber(
    dateString
) {

    const start =
        new Date(
            "2026-03-01T00:00:00"
        );


    const current =
        new Date(
            dateString +
            "T00:00:00"
        );


    return (
        Math.floor(
            (
                current -
                start
            ) /
            (
                1000 *
                60 *
                60 *
                24
            )
        ) + 1
    );

}


/* =========================================================
   CREATE FILE NAME
========================================================= */

function getObservedFileName(
    dateString
) {

    const parts =
        dateString.split("-");


    const year =
        parts[0];

    const month =
        parts[1];

    const day =
        parts[2];


    return (
        `Observed_Stations(` +
        `${day}-${month}-${year}` +
        `).json`
    );

}


/* =========================================================
   GENERATE STATION GRAPH
========================================================= */

async function generateStationGraph() {
    const stationSelect = document.getElementById("graphStation");
    const startInput = document.getElementById("graphStart");
    const endInput = document.getElementById("graphEnd");
    const variableSelect = document.getElementById("graphVariable");

    if (!stationSelect || !startInput || !endInput || !variableSelect) {
        console.error("Graph controls are missing.");
        return;
    }

    const stationValue = stationSelect.value;
    const startDate = startInput.value;
    const endDate = endInput.value;
    const variable = variableSelect.value;

    if (!stationValue) return alert("Please select a station.");
    if (!startDate || !endDate) return alert("Please select start and end dates.");
    if (startDate > endDate) return alert("Start date cannot be after end date.");

    const info = VARIABLE_INFO[variable];
    if (!info) return alert("Invalid parameter selected.");

    // Selecting an actual temperature automatically compares it with its
    // corresponding departure. Other parameters continue to show one series.
    const pairedVariable = variable === "Mx_Temp" ? "Mx_Dep" :
                           variable === "Mn_Temp" ? "Mn_Dep" : null;
    const pairedInfo = pairedVariable ? VARIABLE_INFO[pairedVariable] : null;

    const labels = [];
    const primaryValues = [];
    const pairedValues = [];
    let stationName = stationValue;
    let loaded = 0;
    let failed = 0;
    let current = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T00:00:00");

    while (current <= end) {
        const year = current.getFullYear();
        const month = String(current.getMonth() + 1).padStart(2, "0");
        const day = String(current.getDate()).padStart(2, "0");
        const dateString = `${year}-${month}-${day}`;
        const dayNumber = getGraphDayNumber(dateString);
        const url = `${CONFIG.dataFolder}${getObservedFileName(dateString)}`;

        try {
            const response = await fetch(url, { cache: "no-store" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const feature = findStationFeature(data, stationValue);

            labels.push(formatGraphDate(dateString));
            if (feature) {
                const properties = feature.properties || {};
                stationName = properties.Stat_Name ?? properties.Station ?? properties.Station_Name ?? stationName;
                primaryValues.push(getObservedValueForGraph(properties, variable, dayNumber));
                if (pairedVariable) {
                    pairedValues.push(getObservedValueForGraph(properties, pairedVariable, dayNumber));
                }
                loaded++;
            } else {
                primaryValues.push(null);
                if (pairedVariable) pairedValues.push(null);
            }
        } catch (error) {
            failed++;
            console.error("Graph data error:", url, error);
            labels.push(formatGraphDate(dateString));
            primaryValues.push(null);
            if (pairedVariable) pairedValues.push(null);
        }
        current.setDate(current.getDate() + 1);
    }

    if (loaded === 0) return alert("No data found for the selected station and date range.");

    drawStationAnalysisChart(labels, primaryValues, stationName, info,
        pairedVariable ? { values: pairedValues, info: pairedInfo } : null);

    const status = document.getElementById("graphStatus");
    if (status) status.textContent = `${loaded} daily record(s) loaded${failed ? `; ${failed} file(s) could not be loaded` : ""}.`;
}


/* =========================================================
   FORMAT GRAPH DATE
========================================================= */

function formatGraphDate(
    dateString
) {

    const parts =
        dateString.split("-");


    return (
        `${parts[2]}-${parts[1]}-${parts[0]}`
    );

}


/* =========================================================
   DRAW STATION GRAPH
========================================================= */

function drawStationAnalysisChart(labels, values, stationName, info, pairedSeries = null) {
    const canvas = document.getElementById("analysisChart");
    if (!canvas) return console.error("analysisChart canvas not found.");
    if (typeof Chart === "undefined") {
        alert("Chart.js is not loaded.");
        return;
    }
    if (analysisChart) {
        analysisChart.destroy();
        analysisChart = null;
    }

    const datasets = [{
        label: `${stationName} — ${info.title}`,
        data: values,
        borderColor: "#269fe8",
        backgroundColor: "rgba(38,159,232,0.16)",
        borderWidth: 2,
        tension: 0.25,
        pointRadius: 3,
        spanGaps: true,
        yAxisID: pairedSeries ? "temperatureAxis" : "y"
    }];

    if (pairedSeries) {
        datasets.push({
            label: `${stationName} — ${pairedSeries.info.title}`,
            data: pairedSeries.values,
            borderColor: "#f28c28",
            backgroundColor: "rgba(242,140,40,0.14)",
            borderWidth: 2,
            borderDash: [6, 4],
            tension: 0.25,
            pointRadius: 3,
            spanGaps: true,
            yAxisID: "departureAxis"
        });
    }

    const unit = info.unit || "";
    analysisChart = new Chart(canvas, {
        type: "line",
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            plugins: {
                legend: { display: true, position: "top" },
                title: {
                    display: true,
                    text: pairedSeries
                        ? `${stationName} — ${info.title} & ${pairedSeries.info.title}`
                        : `${stationName} — ${info.title}`
                },
                tooltip: {
                    callbacks: {
                        label: context => {
                            const value = context.parsed.y;
                            return `${context.dataset.label}: ${value === null || value === undefined ? "No data" : `${value} ${unit}`}`;
                        }
                    }
                }
            },
            scales: {
                x: { title: { display: true, text: "Date" } },
                ...(pairedSeries ? {
                    temperatureAxis: {
                        type: "linear",
                        position: "left",
                        min: 0,
                        max: 50,
                        ticks: { stepSize: 5 },
                        title: { display: true, text: `Temperature (${unit})`, color: "#269fe8" },
                        grid: { drawOnChartArea: true }
                    },
                    departureAxis: {
                        type: "linear",
                        position: "right",
                        min: -10,
                        max: 10,
                        ticks: { stepSize: 2 },
                        title: { display: true, text: `Temperature Departure (${unit})`, color: "#f28c28" },
                        grid: { drawOnChartArea: false }
                    }
                } : {
                    y: { title: { display: true, text: `${info.title} (${unit})` } }
                })
            }
        }
    });
}



/* =========================================================
   MAP RESIZE
========================================================= */

function scheduleMapResize() {

    if (!map) {

        return;

    }


    requestAnimationFrame(
        () => {

            setTimeout(
                () => {

                    map.invalidateSize(
                        {
                            pan:
                                false,

                            animate:
                                false

                        }
                    );

                },
                100
            );

        }
    );

}



/* =========================================================
   DATE UTILITIES
========================================================= */

function parseDateOnly(
    value
) {

    const parts =
        value.split(
            "-"
        );


    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

}



function toISODate(
    date
) {

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return (
        `${year}-${month}-${day}`
    );

}



function getDayNumber(
    dateString
) {

    const start =
        parseDateOnly(
            CONFIG.startDate
        );


    const current =
        parseDateOnly(
            dateString
        );


    return (
        Math.round(
            (
                current -
                start
            ) /
            86400000
        ) + 1
    );

}



function enumerateDates(
    start,
    end
) {

    const dates = [];


    let current =
        parseDateOnly(
            start
        );


    const final =
        parseDateOnly(
            end
        );


    while (
        current <=
        final
    ) {

        dates.push(
            toISODate(
                current
            )
        );


        current.setDate(
            current.getDate() + 1
        );

    }


    return dates;

}



/* =========================================================
   FORMATTING
========================================================= */

function formatDate(
    dateString
) {

    return parseDateOnly(
        dateString
    )
    .toLocaleDateString(
        "en-GB",
        {

            day:
                "2-digit",

            month:
                "long",

            year:
                "numeric"

        }
    );

}



function formatShortDate(
    dateString
) {

    return parseDateOnly(
        dateString
    )
    .toLocaleDateString(
        "en-GB",
        {

            day:
                "2-digit",

            month:
                "short"

        }
    );

}



function formatNumber(
    value
) {

    const number =
        Number(value);


    if (
        !Number.isFinite(
            number
        )
    ) {

        return "--";

    }


    return number.toFixed(
        1
    );

}



/* =========================================================
   HELPERS
========================================================= */

function toNumber(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return NaN;

    }


    if (
        typeof value ===
        "number"
    ) {

        return value;

    }


    const number =
        Number(
            String(value)
                .replace(
                    /,/g,
                    ""
                )
                .trim()
        );


    return number;

}



function isMissingValue(
    value
) {

    return (
        value === null ||
        value === undefined ||
        !Number.isFinite(
            Number(value)
        )
    );

}



function cleanStationName(
    value
) {

    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    ) {

        return "Unknown station";

    }


    return String(
        value
    ).trim();

}



function escapeHTML(
    value
) {

    return String(
        value
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}



function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.textContent =
            value;

    }

}



function setStatus(
    message,
    type
) {

    const element =
        document.getElementById(
            "dataStatus"
        );


    if (!element) {

        return;

    }


    element.textContent =
        message;


    element.className =
        `status ${type}`;

}



/* =========================================================
   INITIAL UI
========================================================= */

function setInitialUI() {

    const picker =
        document.getElementById(
            "datePicker"
        );


    if (picker) {

        picker.value =
            CONFIG.defaultDate;

        picker.min =
            CONFIG.startDate;

        picker.max =
            CONFIG.endDate;

    }


    const maxTemp =
        document.querySelector(
            '[data-variable="Mx_Temp"]'
        );


    if (maxTemp) {

        maxTemp.checked =
            true;

    }


    updateDateButtons();

}
