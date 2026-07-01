// JavaScript logic for Cybernetic Pivot

// State management
const state = {
    optimizationProblem: '',
    parameterValue: 5,
    solution: null
};

// DOM elements
const optimizationInput = document.getElementById('optimization-input');
const runSolverButton = document.getElementById('run-solver');
const parameterSlider = document.getElementById('parameter-slider');
const sliderValueDisplay = document.getElementById('slider-value');
const visualization = document.getElementById('visualization');
const tooltip = document.getElementById('tooltip');
const placeholderText = document.getElementById('placeholder-text');

// Event listeners
optimizationInput.addEventListener('input', (e) => {
    state.optimizationProblem = e.target.value;
    visualizeCurrentProblem(state.optimizationProblem);
});

parameterSlider.addEventListener('input', (e) => {
    state.parameterValue = parseFloat(e.target.value);
    sliderValueDisplay.textContent = state.parameterValue;
});

runSolverButton.addEventListener('click', () => {
    if (!state.optimizationProblem) {
        displayInlineError('Please define an optimization problem first!');
        return;
    }
    solveOptimizationProblem(state.optimizationProblem);
});

// Setup function to initialize the app
document.addEventListener('DOMContentLoaded', () => {
    setup();
});

function setup() {
    sliderValueDisplay.textContent = state.parameterValue;
    placeholderText.style.display = 'block';
    // Automatically solve an example problem on load
    const exampleProblem = 'x*x + y*y';
    state.optimizationProblem = exampleProblem;
    optimizationInput.value = exampleProblem;
    visualizeCurrentProblem(exampleProblem);
    solveOptimizationProblem(exampleProblem);
}

// Function to solve the optimization problem
async function solveOptimizationProblem(problem) {
    try {
        clearVisualization();
        displayLoadingMessage();

        // Simulate parsing and generating the problem as a TensorFlow.js computation graph
        const variables = tf.tensor2d(randomData(10), [10, 2]);
        const objective = ([x, y]) => eval(problem.replace(/x/g, `(${x})`).replace(/y/g, `(${y})`));
        const solutions = variables.arraySync().map(([x, y]) => ({ x, y, value: objective([x, y]) }));

        // Sort solutions by the objective value
        solutions.sort((a, b) => a.value - b.value);
        state.solution = solutions[0];

        // Visualize the solutions
        visualizeSolutions(solutions);
    } catch (error) {
        console.error('Error solving optimization problem:', error);
        displayInlineError('There was an error solving the optimization problem. Please check your input and try again.');
    } finally {
        clearLoadingMessage();
    }
}

// Function to generate random data as input for TensorFlow.js
function randomData(count) {
    const data = [];
    for (let i = 0; i < count; i++) {
        data.push([Math.random() * 10 - 5, Math.random() * 10 - 5]); // Generates random points in range [-5, 5]
    }
    return data;
}

// Function to visualize solutions using D3.js
function visualizeSolutions(solutions) {
    // Clear previous visualization
    d3.select('#visualization').selectAll('*').remove();
    placeholderText.style.display = 'none';

    const svg = d3.select('#visualization')
                  .append('svg')
                  .attr('width', '100%')
                  .attr('height', '100%');

    const width = visualization.clientWidth;
    const height = visualization.clientHeight;

    const xScale = d3.scaleLinear().domain([-5, 5]).range([0, width]);
    const yScale = d3.scaleLinear().domain([-5, 5]).range([height, 0]);

    // Draw points
    svg.selectAll('circle')
        .data(solutions)
        .enter()
        .append('circle')
        .attr('cx', d => xScale(d.x))
        .attr('cy', d => yScale(d.y))
        .attr('r', 5)
        .attr('fill', d => d === state.solution ? '#ff5722' : '#1363df')
        .on('mouseover', (event, d) => {
            tooltip.style.display = 'block';
            tooltip.style.left = `${event.pageX}px`;
            tooltip.style.top = `${event.pageY - 28}px`;
            tooltip.textContent = `x: ${d.x.toFixed(2)}, y: ${d.y.toFixed(2)}, value: ${d.value.toFixed(2)}`;
            tooltip.style.opacity = 1;
        })
        .on('mouseout', () => {
            tooltip.style.display = 'none';
            tooltip.style.opacity = 0;
        });

    displaySolution(state.solution);
}

// Function to visualize the current problem (optional)
function visualizeCurrentProblem(problem) {
    clearVisualization();
    if (problem) {
        placeholderText.style.display = 'none';
        d3.select('#visualization').append('text')
                                .text(`Current Problem: ${problem}`)
                                .attr('x', '50%')
                                .attr('y', '50%')
                                .attr('text-anchor', 'middle')
                                .style('font-size', '24px')
                                .style('fill', '#e0e7ff');
    } else {
        placeholderText.style.display = 'block';
    }
}

// Function to display solution
function displaySolution(solution) {
    const existingSolutionDisplay = document.getElementById('solution-display');
    if (existingSolutionDisplay) {
        existingSolutionDisplay.remove();
    }

    if (solution) {
        const solutionText = `Optimal solution found! X: ${solution.x.toFixed(2)}, Y: ${solution.y.toFixed(2)}, Value: ${solution.value.toFixed(2)}`;
        const solutionDisplay = document.createElement('div');
        solutionDisplay.textContent = solutionText;
        solutionDisplay.style.color = '#0f0';
        solutionDisplay.style.marginTop = '10px';
        solutionDisplay.id = 'solution-display';
        document.getElementById('app').appendChild(solutionDisplay);
    }
}

// Function to display loading message
function displayLoadingMessage() {
    clearVisualization();
    placeholderText.style.display = 'none';
    d3.select('#visualization').append('text')
                                .text('Solving...')
                                .attr('x', '50%')
                                .attr('y', '50%')
                                .attr('text-anchor', 'middle')
                                .style('font-size', '24px')
                                .style('fill', '#e0e7ff');
}

// Function to clear loading message
function clearLoadingMessage() {
    placeholderText.style.display = 'block';
    d3.select('#visualization').selectAll('text').remove();
}

// Function to clear visualization area
function clearVisualization() {
    placeholderText.style.display = 'none';
    visualization.textContent = '';
    d3.select('#visualization').selectAll('*').remove();
}

// Function to display inline error messages
function displayInlineError(message) {
    const existingErrorDisplay = document.getElementById('error-display');
    if (existingErrorDisplay) {
        existingErrorDisplay.textContent = message;
        return;
    }

    const errorDisplay = document.createElement('div');
    errorDisplay.id = 'error-display';
    errorDisplay.textContent = message;
    errorDisplay.style.color = 'red';
    errorDisplay.style.marginTop = '10px';
    errorDisplay.style.textAlign = 'center';
    document.getElementById('app').appendChild(errorDisplay);

    setTimeout(() => {
        if (errorDisplay) {
            errorDisplay.remove();
        }
    }, 5000); // Remove error message after 5 seconds
}