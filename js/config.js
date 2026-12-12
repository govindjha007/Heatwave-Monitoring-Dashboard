window.APP_CONFIG = {

    // ==============================
    // GEOSERVER
    // ==============================

    geoserverBase:
        "http://localhost:8080/geoserver",

    workspace:
        "Heatwave",


    // ==============================
    // LOCAL JSON
    // ==============================

    dataFolder:
        "Heatwave-Monitoring-Dashboard/data/",

    dataFilePattern:
        "HWCW_Status{n2}.json",


    // ==============================
    // DAYS
    // ==============================

    firstDay:
        1,

    lastDay:
        122,


    // ==============================
    // GEOSERVER WMS LAYERS
    // ==============================

    geoserverLayers: {

        maxTemp:
            "D{day}_Mx_Temp",

        minTemp:
            "D{day}_Mn_Temp",

        maxDep:
            "D{day}_Mx_Dep",

        minDep:
            "D{day}_Mn_Dep",

        rh0830:
            "D{day}_RH_0830",

        rh1730:
            "D{day}_RH_1730"

    },


    // ==============================
    // WMS
    // ==============================

    wms: {

        version:
            "1.1.1",

        format:
            "image/png",

        transparent:
            true,

        opacity:
            1.0

    }

};
