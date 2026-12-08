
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

        //temp chart celsius
        const temperatureChart = new Chart(
            document.getElementById("temperatureChart"),
            {
                type: "line",

                data: {

                    datasets: [

                        {
                            label: "Alien Lab (People)",
                            data: groups.alienWithPeople.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "red",
                            pointRadius: 0
                        },

                        {
                            label: "Apple Lab (People)",
                            data: groups.appleWithPeople.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "blue",
                            pointRadius: 0
                        },

                        {
                            label: "Apple Lab (No People)",
                            data: groups.appleWithoutPeople.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "green",
                            pointRadius: 0
                        },

                        {
                            label: "Alien Lab (No People)",
                            data: groups.alienWithoutPeople.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "orange",
                            pointRadius: 0
                        },

                        {
                            label: "Lobby (Busiest)",
                            data: groups.lobby.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "purple",
                            pointRadius: 0
                        },

                        {
                            label: "Home (Neutral)",
                            data: groups.home.map(reading => ({
                                x: reading.id,
                                y: Number(reading.temperature_c)
                            })),
                            borderColor: "black",
                            pointRadius: 0
                        }

                    ]

                },

                options: {

                    responsive: true,

                    scales: {

                        x: {
                            type: "linear",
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


//makes the charts on the website
createCharts();
