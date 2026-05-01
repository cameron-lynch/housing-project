const scatterSvg = d3.select("#scatterPlot");
const scatterWidth = +scatterSvg.attr("width");
const scatterHeight = +scatterSvg.attr("height");

const scatterMargin = { top: 55, right: 60, bottom: 80, left: 95 };
const scatterInnerWidth = scatterWidth - scatterMargin.left - scatterMargin.right;
const scatterInnerHeight = scatterHeight - scatterMargin.top - scatterMargin.bottom;

const scatterChart = scatterSvg.append("g")
    .attr("transform", `translate(${scatterMargin.left}, ${scatterMargin.top})`);

const tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip");

const color = d3.scaleOrdinal(d3.schemeTableau10);

d3.csv("data/indiana_housing.csv").then(data => {

    data.forEach(d => {
        d.MedianPrice = +d.MedianPrice;
        d.MedianSquareFeet = +d.MedianSquareFeet;
        d.Bedrooms = +d.Bedrooms;
        d.Bathrooms = +d.Bathrooms;
        d.Population = +d.Population;
    });

    data.sort((a, b) => b.MedianPrice - a.MedianPrice);
    const top25 = data.slice(0, 25);

    const x = d3.scaleLinear()
        .domain([1200, d3.max(top25, d => d.MedianSquareFeet) + 250])
        .range([0, scatterInnerWidth]);

    const y = d3.scaleLinear()
        .domain([150000, d3.max(top25, d => d.MedianPrice) + 60000])
        .range([scatterInnerHeight, 0]);

    const radius = d3.scaleSqrt()
        .domain([0, d3.max(top25, d => d.Population)])
        .range([7, 25]);

    scatterChart.append("g")
        .attr("transform", `translate(0, ${scatterInnerHeight})`)
        .call(d3.axisBottom(x).tickFormat(d3.format(",")));

    scatterChart.append("g")
        .call(d3.axisLeft(y).tickFormat(d3.format("$,.0f")));

    scatterChart.append("text")
        .attr("x", scatterInnerWidth / 2)
        .attr("y", scatterInnerHeight + 55)
        .attr("text-anchor", "middle")
        .text("Median Square Feet");

    scatterChart.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -scatterInnerHeight / 2)
        .attr("y", -70)
        .attr("text-anchor", "middle")
        .text("Median Home Price");

    scatterChart.selectAll("circle")
        .data(top25)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.MedianSquareFeet))
        .attr("cy", d => y(d.MedianPrice))
        .attr("r", d => radius(d.Population))
        .attr("fill", d => color(d.County))
        .attr("opacity", 0.75)
        .attr("stroke", "#222")
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            tooltip.style("display", "block")
                .html(`
                    <strong>${d.County} County</strong><br>
                    Price: $${d.MedianPrice.toLocaleString()}<br>
                    Sq Ft: ${d.MedianSquareFeet}<br>
                    Population: ${d.Population.toLocaleString()}
                `);
        })
        .on("mousemove", event => {
            tooltip.style("left", event.pageX + 10 + "px")
                   .style("top", event.pageY + 10 + "px");
        })
        .on("mouseout", () => tooltip.style("display", "none"))
        .on("click", (event, d) => updateBarChart(d));

    updateBarChart(top25[0]);
});

function updateBarChart(countyData) {

    d3.select("#countyTitle")
        .text(`${countyData.County} County Housing Details`);

    const barSvg = d3.select("#barChart");
    barSvg.selectAll("*").remove();

    const margin = { top: 30, right: 80, bottom: 50, left: 140 };
    const width = +barSvg.attr("width") - margin.left - margin.right;
    const height = +barSvg.attr("height") - margin.top - margin.bottom;

    const g = barSvg.append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    const countyColor = color(countyData.County);

    const barData = [
        { label: "Median Price", value: countyData.MedianPrice, display: `$${countyData.MedianPrice.toLocaleString()}` },
        { label: "Sq Ft", value: countyData.MedianSquareFeet, display: countyData.MedianSquareFeet },
        { label: "Bedrooms", value: countyData.Bedrooms, display: countyData.Bedrooms },
        { label: "Bathrooms", value: countyData.Bathrooms, display: countyData.Bathrooms },
        { label: "Population", value: countyData.Population, display: countyData.Population.toLocaleString() }
    ];

    const x = d3.scaleLinear()
        .domain([0, d3.max(barData, d => d.value)])
        .range([0, width]);

    const y = d3.scaleBand()
        .domain(barData.map(d => d.label))
        .range([0, height])
        .padding(0.25);

    g.append("g").call(d3.axisLeft(y));
    g.append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(x).ticks(5));

    g.selectAll("rect")
        .data(barData)
        .enter()
        .append("rect")
        .attr("y", d => y(d.label))
        .attr("width", d => x(d.value))
        .attr("height", y.bandwidth())
        .attr("fill", countyColor);

    g.selectAll("text.label")
        .data(barData)
        .enter()
        .append("text")
        .attr("x", d => x(d.value) + 5)
        .attr("y", d => y(d.label) + y.bandwidth()/2 + 4)
        .text(d => d.display)
        .style("font-size", "12px");
}