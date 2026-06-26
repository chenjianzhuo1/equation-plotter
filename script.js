// script.js
// 等待页面加载完毕
document.addEventListener('DOMContentLoaded', function () {
    // 获取 DOM 元素
    const equationInput = document.getElementById('equationInput');
    const plotBtn = document.getElementById('plotBtn');
    const chartContainer = document.getElementById('chartContainer');

    // 初始化 ECharts 实例
    const myChart = echarts.init(chartContainer);

    // 默认绘制一次初始方程 (Math.sin(x))
    drawChart('Math.sin(x)');

    // 绑定绘制按钮的点击事件
    plotBtn.addEventListener('click', function () {
        const equationStr = equationInput.value.trim();
        if (equationStr) {
            drawChart(equationStr);
        } else {
            alert('请输入一个方程！');
        }
    });

    // 按回车键也可以触发绘制
    equationInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            plotBtn.click();
        }
    });

    // 窗口大小变化时，自适应图表
    window.addEventListener('resize', function () {
        myChart.resize();
    });

    // 核心绘图函数
    function drawChart(equationStr) {
        try {
            // 1. 生成数据点：从 -10 到 10，步长 0.1（共200个点）
            const data = [];
            const xMin = -10;
            const xMax = 10;
            const step = 0.1;

            // 创建一个函数，安全地解析用户输入的方程
            // 注意：这里使用 Function 构造函数比 eval 更安全一些，且能在局部作用域内执行
            const fn = new Function('x', `return (${equationStr});`);

            let hasValidData = false;
            for (let x = xMin; x <= xMax; x += step) {
                let y;
                try {
                    y = fn(x);
                } catch (e) {
                    y = NaN; // 如果计算出错，标记为无效值
                }

                // 只保留有限数字，过滤掉 Infinity、-Infinity 和 NaN
                if (typeof y === 'number' && isFinite(y) && !isNaN(y)) {
                    data.push([x, y]);
                    hasValidData = true;
                } else {
                    // ECharts 可以处理 null，但为了不断线，我们也可以保留数据点但设为 null
                    // 这里我们直接跳过，会导致图像断裂，适合显示不连续的函数 (如 tan(x))
                    // 如果你想显示连续但忽略无效点，可以 push([x, null])
                    // 根据数学绘图习惯，我们使用 null 来断开线段
                    data.push([x, null]);
                }
            }

            if (!hasValidData) {
                alert('在 -10 到 10 范围内未生成有效数据点，请检查方程是否合理。');
                return;
            }

            // 2. 配置 ECharts 选项
            const option = {
                title: {
                    text: `f(x) = ${equationStr}`,
                    left: 'center',
                    textStyle: {
                        fontSize: 16,
                        color: '#333'
                    }
                },
                tooltip: {
                    trigger: 'axis',
                    formatter: function (params) {
                        const p = params[0];
                        if (p && p.value && p.value.length === 2) {
                            return `x: ${p.value[0].toFixed(2)}<br/>y: ${p.value[1].toFixed(4)}`;
                        }
                        return '无效点';
                    }
                },
                grid: {
                    left: 50,
                    right: 30,
                    top: 60,
                    bottom: 40,
                },
                xAxis: {
                    type: 'value',
                    name: 'x',
                    nameLocation: 'middle',
                    nameGap: 25,
                    splitLine: {
                        lineStyle: {
                            color: '#e0e0e0',
                            type: 'dashed'
                        }
                    },
                    axisLine: {
                        lineStyle: {
                            color: '#333'
                        }
                    },
                    min: -10,
                    max: 10,
                },
                yAxis: {
                    type: 'value',
                    name: 'y',
                    nameLocation: 'middle',
                    nameGap: 35,
                    splitLine: {
                        lineStyle: {
                            color: '#e0e0e0',
                            type: 'dashed'
                        }
                    },
                    axisLine: {
                        lineStyle: {
                            color: '#333'
                        }
                    },
                    // 让 y 轴范围自适应，但也可以固定，这里我们留空让 ECharts 自动计算
                },
                series: [
                    {
                        name: 'f(x)',
                        type: 'line',
                        data: data,
                        smooth: false, // 保持原始数据点，不进行平滑，以准确显示
                        symbol: 'none', // 不显示数据点标记，只显示线条
                        lineStyle: {
                            color: '#e74c3c',
                            width: 2
                        },
                        connectNulls: false, // 遇到 null 值断开线条
                    }
                ],
                // 增加数据缩放功能，方便查看细节
                dataZoom: [
                    {
                        type: 'inside',
                        start: 0,
                        end: 100
                    },
                    {
                        start: 0,
                        end: 100
                    }
                ],
            };

            // 3. 设置配置并绘图
            myChart.setOption(option, true); // true 表示替换原有配置

        } catch (error) {
            alert(`输入方程有误: ${error.message}\n请检查语法，确保使用 Math 对象。`);
            console.error(error);
        }
    }
});