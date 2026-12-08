//buttons access chart and data
let temperatureChart;
let sensorGroups;
//switches temperatures displayed
let currentUnit = "celsius";

// Retrieve sensor readings from MySQL
async function getSensorData() {

    const response = await fetch("/api/readings");

    if (!response.ok) {
        throw new Error("Failed to retrieve sensor readings");
    }

    return await response.json();
}


// Separate readings into six groups using their IDs
function separateData(data) {

    return {

        alienWithPeople: data.filter(
            reading => reading.id >= 1 && reading.id <= 915
        ),

        appleWithPeople: data.filter(
            reading => reading.id >= 916 && reading.id <= 1830
        ),

        appleWithoutPeople: data.filter(
            reading => reading.id >= 1831 && reading.id <= 2745
        ),

        alienWithoutPeople: data.filter(
            reading => reading.id >= 2746 && reading.id <= 3660
        ),

        lobby: data.filter(
            reading => reading.id >= 3661 && reading.id <= 4575
        ),

        home: data.filter(
            reading => reading.id >= 4576 && reading.id <= 5075
        )

    };

}


// Calculate the average of a particular sensor value
function calculateAverage(data, property) {

    if (data.length === 0) {
        return 0;
    }

    const total = data.reduce(
        (sum, reading) => sum + Number(reading[property]),
        0
    );

    return total / data.length;

}


//all three charts
async function createCharts() {

    try {

        const data = await getSensorData();

        const groups = separateData(data);

        //labels for charts
        const labels = [
            "Alien Lab (People)",
            "Apple Lab (People)",
            "Apple Lab (No People)",
            "Alien Lab (No People)",
            "Lobby (Busiest)",
            "Home (Neutral)"
        ];
//dynamic line chart
sensorGroups = groups;

// Create the chart with the first section
temperatureChart = new Chart(
    document.getElementById("temperatureChart"),
    {
        type: "line",

        data: {

            labels: groups.alienWithPeople.map(
                reading => reading.id
            ),

            datasets: [{
                label: "Alien Lab (People)",

                data: groups.alienWithPeople.map(
                    reading => Number(reading.temperature_c)
                ),

                borderColor: "red",
                backgroundColor: "red",
                pointRadius: 0,
                tension: 0.2
            }]

        },

        options: {

            responsive: true,

            plugins: {
                title: {
                    display: true,
                    text: "Alien Lab (People)"
                }
            },

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Reading ID"
                    }
                },

                y: {
                    title: {
                        display: true,
                        text: "Temperature (°C)"
                    }
                }

            }

        }

    }
);

        //bar chart 1
        new Chart(
            document.getElementById("averageTemperatureChart"),
            {
                type: "bar",

                data: {

                    labels: labels,

                    datasets: [{
                        label: "Average Temperature (°C)",

                        data: [
                            calculateAverage(groups.alienWithPeople, "temperature_c"),
                            calculateAverage(groups.appleWithPeople, "temperature_c"),
                            calculateAverage(groups.appleWithoutPeople, "temperature_c"),
                            calculateAverage(groups.alienWithoutPeople, "temperature_c"),
                            calculateAverage(groups.lobby, "temperature_c"),
                            calculateAverage(groups.home, "temperature_c")
                        ],

                        backgroundColor: [
                            "red",
                            "blue",
                            "green",
                            "orange",
                            "purple",
                            "gray"
                        ]

                    }]

                },

                options: {
                    responsive: true
                }

            }
        );


        //bar chart 2
        new Chart(
            document.getElementById("averageLightChart"),
            {
                type: "bar",

                data: {

                    labels: labels,

                    datasets: [{
                        label: "Average Light Level",

                        data: [
                            calculateAverage(groups.alienWithPeople, "light_level"),
                            calculateAverage(groups.appleWithPeople, "light_level"),
                            calculateAverage(groups.appleWithoutPeople, "light_level"),
                            calculateAverage(groups.alienWithoutPeople, "light_level"),
                            calculateAverage(groups.lobby, "light_level"),
                            calculateAverage(groups.home, "light_level")
                        ],

                        backgroundColor: [
                            "red",
                            "blue",
                            "green",
                            "orange",
                            "purple",
                            "gray"
                        ]

                    }]

                },

                options: {
                    responsive: true
                }

            }
        );


    } catch (error) {

        console.error("Error creating charts:", error);

    }

}


// Change the displayed line chart
function changeChart(section) {

    const chartInformation = {

        alienWithPeople: {
            title: "Alien Lab (People)",
            color: "red"
        },

        appleWithPeople: {
            title: "Apple Lab (People)",
            color: "blue"
        },

        appleWithoutPeople: {
            title: "Apple Lab (No People)",
            color: "green"
        },

        alienWithoutPeople: {
            title: "Alien Lab (No People)",
            color: "orange"
        },

        lobby: {
            title: "Lobby (Busiest)",
            color: "purple"
        },

        home: {
            title: "Home (Neutral)",
            color: "gray"
        }

    };

    const selectedGroup = sensorGroups[section];
    const selectedInformation = chartInformation[section];

    // Update the chart title
    temperatureChart.options.plugins.title.text =
        selectedInformation.title;

    // Update the line color
    temperatureChart.data.datasets[0].label =
        selectedInformation.title;

    temperatureChart.data.datasets[0].borderColor =
        selectedInformation.color;

    temperatureChart.data.datasets[0].backgroundColor =
        selectedInformation.color;

    // Update the chart data
    temperatureChart.data.labels = selectedGroup.map(
        reading => reading.id
    );

temperatureChart.data.datasets[0].data = selectedGroup.map(
    reading => {

        if (currentUnit === "fahrenheit") {
            return Number(reading.temperature_f);
        }

        return Number(reading.temperature_c);

    }
);
    // Refresh the chart
    temperatureChart.update();

}


// Change between Celsius and Fahrenheit
function changeTemperatureUnit(unit) {

    currentUnit = unit;

    // Update the Y-axis title
    if (unit === "fahrenheit") {

        temperatureChart.options.scales.y.title.text =
            "Temperature (°F)";

    } else {

        temperatureChart.options.scales.y.title.text =
            "Temperature (°C)";

    }

    // Get the currently displayed section
    const currentLabel =
        temperatureChart.data.datasets[0].label;

    const sectionNames = {
        "Alien Lab (People)": "alienWithPeople",
        "Apple Lab (People)": "appleWithPeople",
        "Apple Lab (No People)": "appleWithoutPeople",
        "Alien Lab (No People)": "alienWithoutPeople",
        "Lobby (Busiest)": "lobby",
        "Home (Neutral)": "home"
    };

    const section = sectionNames[currentLabel];

    // Retrieve the selected section's readings
    const selectedGroup = sensorGroups[section];

    // Update the temperature values
    temperatureChart.data.datasets[0].data =
        selectedGroup.map(reading => {

            if (unit === "fahrenheit") {
                return Number(reading.temperature_f);
            }

            return Number(reading.temperature_c);

        });

    // Refresh the chart
    temperatureChart.update();

}

//makes the charts on the website
createCharts();
