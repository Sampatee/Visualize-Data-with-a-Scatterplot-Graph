import "./style.css";
import * as d3 from "d3";

const url =
  "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json";

const initRender = () => {
  d3.select("#app").html(
    `
    <svg class="chart"></svg>
    <div id="tooltip"></div>
    `,
  );
};

const renderChart = () => {
  //set margins and chart dimensions
  const margin = { top: 100, right: 20, bottom: 20, left: 70 };
  const width = 920 - margin.left - margin.right;
  const height = 630 - margin.top - margin.bottom;

  //set chart svg
  const chart = d3
    .select(".chart")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  //set heading and sub-heading
  chart
    .append("text")
    .attr("text-anchor", "middle")
    .attr("id", "title")
    .attr("x", width / 2)
    .attr("y", -(margin.top / 2))
    .style("fill", "black")
    .style("font-size", "1.875rem")
    .text("Doping in Professional Bicycle Racing");

  chart
    .append("text")
    .attr("text-anchor", "middle")
    .attr("x", width / 2)
    .attr("y", -(margin.top / 4))
    .style("fill", "black")
    .style("font-size", "1.25rem")
    .text("35 Fastest times up Alpe d'Huez");

  //set tooltip inital opacity
  d3.select("#tooltip").style("opacity", 0);

  //get data
  d3.json(url)
    .then((data) => {
      //map the data
      const mappedData = data.map((d) => ({
        name: d.Name,
        time: d.Time,
        sec: new Date(2025, 0, 1, 0, 0, d.Seconds),
        year: d.Year,
        nationality: d.Nationality,
        isDoped: Boolean(d.Doping),
      }));

      const [minYear, maxYear] = d3.extent(mappedData, (d) => d.year);

      //set scales
      const xScale = d3
        .scaleLinear()
        .domain([minYear - 1, maxYear + 1])
        .range([0, width]);

      const yScale = d3
        .scaleTime()
        .domain(d3.extent(mappedData, (d) => d.sec))
        .range([0, height]);

      const colorScale = d3
        .scaleOrdinal()
        .domain([true, false])
        .range(["#1f77b4", "#ff7f0e"]);

      //define axes
      const xAxis = d3.axisBottom().scale(xScale).tickFormat(d3.format("d"));
      const yAxis = d3
        .axisLeft()
        .scale(yScale)
        .ticks(d3.timeSecond.every(15))
        .tickFormat(d3.timeFormat("%M:%S"));

      //set the axes in chart
      chart
        .append("g")
        .attr("id", "x-axis")
        .attr("transform", `translate(0, ${height})`)
        .call(xAxis);

      chart
        .append("g")
        .attr("id", "y-axis")
        .call(yAxis)
        .append("text")
        .attr("text-anchor", "end")
        .attr("x", -38)
        .attr("y", -44)
        .attr("transform", "rotate(-90)")
        .style("fill", "black")
        .style("font-size", "1.2rem")
        .text("Time in Minutes");

      //set the data
      chart
        .append("g")
        .selectAll(".dot")
        .data(mappedData)
        .join("circle")
        .attr("class", "dot")
        .attr("data-xvalue", (d) => d.year)
        .attr("data-yvalue", (d) => d.sec)
        .attr("index", (d, i) => i)
        .attr("cx", (d) => xScale(d.year))
        .attr("cy", (d) => yScale(d.sec))
        .attr("r", 6)
        .style("fill", (d) => colorScale(d.isDoped))
        .style("stroke-width", 1)
        .style("stroke", "black")
        .on("mouseover", function (e) {
          const hoveredItem = d3.select(this);
          const d = hoveredItem.datum();
          const i = hoveredItem.attr("index");

          d3.select("#tooltip")
            .attr("data-year", d.year)
            .style("left", `${e.pageX}px`)
            .style("top", `${e.pageY - 30}px`)
            .style("opacity", 0.9)
            .html(
              `${d.name}: ${d.nationality}
              <br>
              Year: ${d.year}, Time: ${d.time}
              ${d.isDoped && "<br><br>" + data[i].Doping}`,
            );
        })
        .on("mouseout", function () {
          d3.select("#tooltip").style("opacity", 0);
        });

      //add legends
      const legends = chart
        .append("g")
        .attr("id", "legend")
        .attr(
          "transform",
          `translate(${width - margin.right}, ${height / 2.5})`,
        )
        .selectAll("g")
        .data(colorScale.domain().reverse())
        .join("g");

      legends
        .append("rect")
        .attr("width", 20)
        .attr("height", 20)
        .attr("x", 0)
        .attr("y", (d, i) => 22 * i) //(rect height + 2) * i
        .style("fill", (d) => colorScale(d));

      legends
        .append("text")
        .attr("text-anchor", "end")
        .attr("x", -6)
        .attr("y", (d, i) => 22 * i)
        .attr("dy", 14)
        .style("fill", "black")
        .style("font-size", "0.8rem")
        .text((d) =>
          d ? "Riders with doping allegations" : "No doping allegations",
        );
    })
    .catch((err) => {
      console.log(err);
    });
};

d3.select(document).on("DOMContentLoaded", () => {
  initRender();
  renderChart();
});
