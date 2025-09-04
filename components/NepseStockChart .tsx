import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from "react-native-gifted-charts";

// Type definitions for the API response
interface ChartDataItem {
    value: number;
    timestamp: string;
    volume: number;
}

interface IndexData {
    indices_name: string;
    point_change: number;
    percentage_change: number;
    calculated_on: string;
    latest_price: number;
    chartData: ChartDataItem[];
}

interface ApiResponse {
    success: boolean;
    type: string;
    data: IndexData;
}

const NepseStockChart = () => {
    const [data, setData] = useState<IndexData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [containerWidth, setContainerWidth] = useState(Dimensions.get('window').width - 32); // Default value

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await fetch('https://nepse-data-y5f1.onrender.com/api/indices');
                const json: ApiResponse = await response.json();
                if (json.success && json.data) {
                    setData(json.data);
                } else {
                    setError("Invalid API response");
                }
            } catch (err) {
                setError("Failed to fetch data");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Update container width on dimension change
    useEffect(() => {
        const handleDimensionsChange = () => {
            setContainerWidth(Dimensions.get('window').width - 32);
        };

        const subscription = Dimensions.addEventListener('change', handleDimensionsChange);
        return () => subscription?.remove();
    }, []);

    const formatNumber = (num: number): string => {
        return num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatPercentage = (num: number): string => {
        return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
    };

    const getPriceChangeColor = (change: number): string => {
        return change >= 0 ? '#22c55e' : '#ef4444';
    };

    // Transform data for LineChart
    const getChartData = () => {
        if (!data || !data.chartData) return [];
        // Limit to 20 data points for better performance
        const step = Math.ceil(data.chartData.length / 20);
        return data.chartData
            .filter((_, index) => index % step === 0)
            .map(item => ({
                value: item.value,
                dataPointText: formatNumber(item.value),
            }));
    };

    // Get min and max values for chart
    const getChartRange = () => {
        if (!data || !data.chartData) return { minValue: 0, maxValue: 0 };
        const values = data.chartData.map(item => item.value);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        // Add some padding to the range
        const range = maxValue - minValue;
        const padding = range * 0.1;
        return {
            minValue: minValue - padding,
            maxValue: maxValue + padding,
        };
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={styles.loadingText}>Loading chart data...</Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            </View>
        );
    }

    const chartData = getChartData();
    const { minValue, maxValue } = getChartRange();
    const chartWidth = containerWidth - 32; // Account for container padding

    return (
        <View style={styles.container} onLayout={(event) => {
            const { width } = event.nativeEvent.layout;
            setContainerWidth(width);
        }}>
            <Text style={styles.title}>{data?.indices_name || 'NEPSE'} Index Chart</Text>

            {/* Current price display */}
            {data && (
                <View style={styles.priceContainer}>
                    <Text style={styles.currentPrice}>{formatNumber(data.latest_price)}</Text>
                    <View style={styles.changeContainer}>
                        <Text style={[
                            styles.priceChange,
                            { color: getPriceChangeColor(data.point_change) }
                        ]}>
                            {data.point_change >= 0 ? '+' : ''}{formatNumber(data.point_change)}
                        </Text>
                        <Text style={[
                            styles.percentageChange,
                            { color: getPriceChangeColor(data.percentage_change) }
                        ]}>
                            ({formatPercentage(data.percentage_change)})
                        </Text>
                    </View>
                    <Text style={styles.timestamp}>
                        Last Updated: {new Date(data.calculated_on).toLocaleString()}
                    </Text>
                </View>
            )}

            {/* Chart area */}
            <View style={styles.chartContainer}>
                {chartData.length > 0 ? (
                    <LineChart
                        data={chartData}
                        height={200}
                        width={chartWidth}
                        startFillColor="rgba(34, 197, 94, 0.4)"
                        endFillColor="rgba(34, 197, 94, 0.1)"
                        startOpacity={0.8}
                        endOpacity={0.3}
                        areaChart
                        curved
                        color="#22c55e"
                        dataPointsColor="#22c55e"
                        dataPointsRadius={4}
                        yAxisThickness={0}
                        xAxisThickness={0}
                        yAxisTextStyle={{ color: '#6b7280', fontSize: 10 }}
                        xAxisLabelTextStyle={{ color: '#6b7280', fontSize: 10 }}
                        noOfSections={4}
                        maxValue={maxValue}
                        minValue={minValue}
                        yAxisLabelTexts={[
                            formatNumber(maxValue),
                            formatNumber((maxValue + minValue) / 2),
                            formatNumber(minValue),
                        ]}
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>No chart data available</Text>
                    </View>
                )}
            </View>

            {/* Legend */}
            {/* <View style={styles.legend}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#22c55e' }]} />
                    <Text style={styles.legendText}>Index Value</Text>
                </View>
            </View> */}

            {/* Stats */}
            {/* {data && (
                <View style={styles.stats}>
                    <Text style={styles.statsTitle}>Trading Statistics</Text>
                    <Text style={styles.statsText}>Data Points: {data.chartData.length}</Text>
                    <Text style={styles.statsText}>
                        Range: {formatNumber(Math.min(...data.chartData.map(d => d.value)))} - {formatNumber(Math.max(...data.chartData.map(d => d.value)))}
                    </Text>
                </View>
            )} */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 12,
        textAlign: 'center',
    },
    loadingContainer: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 8,
        fontSize: 16,
        color: '#6b7280',
    },
    errorContainer: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#ef4444',
        textAlign: 'center',
    },
    priceContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    currentPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    changeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    priceChange: {
        fontSize: 16,
        fontWeight: '500',
        marginRight: 8,
    },
    percentageChange: {
        fontSize: 14,
        fontWeight: '500',
    },
    timestamp: {
        fontSize: 12,
        color: '#6b7280',
    },
    chartContainer: {
        height: 220, // Fixed height for the chart
        marginBottom: 12,
        alignItems: 'center', // Center the chart horizontally
        overflow: 'hidden', // Prevent overflow
    },
    noDataContainer: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noDataText: {
        fontSize: 16,
        color: '#6b7280',
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
    },
    legendColor: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 6,
    },
    legendText: {
        fontSize: 12,
        color: '#4b5563',
    },
    stats: {
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        paddingTop: 12,
    },
    statsTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8,
    },
    statsText: {
        fontSize: 12,
        color: '#4b5563',
        marginBottom: 4,
    },
});

export default NepseStockChart;