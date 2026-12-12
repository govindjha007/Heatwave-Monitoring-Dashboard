GIS-Based Heatwave Monitoring and Visualization Dashboard

A web-based GIS dashboard to monitor and visualize heat wave conditions across India's districts using open-source geospatial technology. Built during my internship at the India Meteorological Department (IMD), New Delhi.

🔗 Live Demo: https://govindjha007.github.io/Heatwave-Monitoring-Dashboard/

Dashboard Preview

📌 About the Project

Heat waves are among the most dangerous weather hazards in India. This project presents heat wave status data on an interactive map so that affected districts can be identified quickly, without needing desktop GIS software.

The dashboard reads district boundaries (GeoJSON) and heat wave status files (JSON), and displays them on an interactive web map with a legend and severity indication.

✨ Features
Interactive web map with zoom and pan
District-level heat wave status visualization
Severity-based colour coding with a map legend
Click on a district to view its details
Lightweight static site: no backend or database needed
Runs in any modern browser
🖼️ Screenshots
Dashboard View	Severe Heat Wave
Dashboard	Severe Heat Wave

mapview:<img width="1118" height="765" alt="image" src="https://github.com/user-attachments/assets/7c54a594-9d1a-41ae-8ed1-c40ff812d6f6" />
dashboardview:<img width="1916" height="911" alt="image" src="https://github.com/user-attachments/assets/0c584334-3cef-4281-a00f-39aaf0953239" />
statisticview:<img width="367" height="742" alt="image" src="https://github.com/user-attachments/assets/a39873df-cd07-48ab-b83d-ed0bd5e47263" />
graphicalanalysis:<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/3efd769e-af17-4934-bc8b-89f7fae52eea" />
heatwave/severeheatwave:<img width="1883" height="907" alt="image" src="https://github.com/user-attachments/assets/e4691865-1c1f-4286-b6d1-be284514089d" />


🛠️ Tech Stack
Area	Tools
Frontend	HTML5, CSS3, JavaScript
Web mapping	Leaflet.js
Data formats	GeoJSON, JSON
GIS / Services	GeoServer, WMS, GetFeatureInfo, SLD
Hosting	GitHub Pages
📁 Project Structure
Heatwave-Monitoring-Dashboard/
├── css/              # Stylesheets
├── js/               # JavaScript (map logic, data loading)
├── images/           # Icons and screenshots
├── Data/             # dist.geojson and HWCW_Status JSON files
├── index.html        # Main page
├── heatwave.png      # Preview image
├── severehw.svg      # Severe heat wave icon
└── README.md
🚀 How to Run Locally

Browsers block loading data files when you open index.html directly, so use a local server.

Clone the repository
bash
git clone https://github.com/govindjha007/Heatwave-Monitoring-Dashboard.git
cd Heatwave-Monitoring-Dashboard
Start a local server (any one of these)
bash
# Python
python -m http.server 8000

# Node.js
npx serve

Or use the Live Server extension in VS Code.

Open in your browser
http://localhost:8000

An internet connection is needed for map tiles and any CDN-hosted libraries.

🌐 Deployment

The project is hosted with GitHub Pages (Settings → Pages → Deploy from branch → main / root).

📊 Data
Data/dist.geojson: district boundaries
Data/HWCW_Status*.json: heat wave / cold wave status data

Data is sourced from the India Meteorological Department (IMD) and is used here for learning and demonstration purposes.

🔮 Future Improvements
Date selector / time-series view for status changes
District-wise charts and statistics
Mobile-friendly layout improvements
Automatic daily data updates
🙏 Acknowledgements
India Meteorological Department (IMD), New Delhi for the internship opportunity and data
Dr. Iyyappan Muthukumarasamy, Scientist-D, IMD, for guidance as project coordinator
Leaflet and the open-source GIS community
👤 Author

Govind Jha B.Tech (Geoinformatics), Netaji Subhas University of Technology (NSUT), New Delhi GitHub: @govindjha007
