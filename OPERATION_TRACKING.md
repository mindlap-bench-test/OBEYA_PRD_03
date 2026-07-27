# Operation Tracking and Deviation Monitoring

## Overview

This document describes the operation tracking and deviation monitoring system implemented for story #14. The system provides comprehensive tracking of switch operations, detection of deviations from expected runtime, and generation of weekly reports.

## Key Features

### 1. Operation Counting

Track ON events, OFF events, and total operation counts for each switch:
- **ON Events**: Count of times a switch turned ON
- **OFF Events**: Count of times a switch turned OFF
- **Total Operations**: Sum of ON and OFF events
- **Total ON Duration**: Sum of all durations when the switch was ON

Implementation: `src/services/operationTracker.ts`

### 2. Frequent Switching Detection

Detect and alert when switches are operated too frequently:
- Configurable threshold for operation count
- Time-window based detection (hour, day, week)
- Severity levels (low, medium, high)
- Helps identify potentially problematic operational patterns

Implementation: `OperationTracker.detectFrequentSwitching()`

### 3. Operational Trend Analysis

Analyze how switch usage patterns change over time:
- Period-based analysis (day, week, month)
- Average ON duration calculation
- Trend detection (increasing, decreasing, stable)
- Comparison with previous periods

Implementation: `OperationTracker.analyzeOperationalTrend()`

### 4. Expected Runtime Configuration

Configure expected daily runtime per switch:
- Support for per-switch configuration
- Timezone-aware settings
- Flexible configuration (can be extended for switch type or zone)
- Easy update and deletion of configurations

Implementation: `operationAPI.configureExpectedRuntime()`

### 5. Deviation Detection

Automatically detect when actual runtime deviates from expected:
- Over-utilized detection (actual > expected × 1.1)
- Under-utilized detection (actual < expected × 0.9)
- Severity calculation based on percentage difference
- High severity: > 50% difference
- Medium severity: 25-50% difference
- Low severity: 10-25% difference

Implementation: `DeviationDetector.detectDeviations()`

### 6. Weekly Deviation Reports

Generate comprehensive weekly reports with four dimensions of analysis:

1. **Switches Exceeding Allowed Duration (Over-Utilized)**
   - Lists all switches that ran longer than expected
   - Shows expected vs actual duration
   - Includes percentage overrun
   - Severity indicators

2. **Under-Utilized Switches**
   - Lists switches that ran less than expected
   - Shows shortfall in runtime
   - May indicate configuration issues or reduced usage
   - Severity indicators

3. **Repeat Deviations**
   - Identifies switches with recurring deviation patterns
   - Tracks how many times a switch has deviated
   - Helps identify systemic issues vs one-time incidents

4. **Severity-Wise Deviations**
   - Categorizes all deviations by severity (high, medium, low)
   - Helps prioritize remediation efforts
   - Critical alerts (severity = high) highlighted

Report includes summary statistics:
- Total deviation count
- Number of affected switches
- Count of critical alerts

Implementation: `DeviationDetector.generateWeeklyReport()`

## Architecture

### Data Models

Core types defined in `src/types/index.ts`:

- **OperationCount**: Tracks counts and durations per switch
- **SwitchActivity**: Individual ON/OFF events
- **DeviationRecord**: Single deviation instance
- **WeeklyDeviationReport**: Aggregated weekly report
- **ExpectedRuntime**: Configuration for expected runtime
- **FrequentSwitchingAlert**: Alert for frequent switching
- **OperationalTrend**: Trend analysis results

### Service Layer

**OperationTracker** (`src/services/operationTracker.ts`)
- Tracks operation counts from activities
- Detects frequent switching
- Analyzes operational trends

**DeviationDetector** (`src/services/deviationDetector.ts`)
- Detects deviations from expected runtime
- Generates weekly reports
- Tracks repeat deviations

**OperationRepository** (`src/services/repository.ts`)
- In-memory data persistence
- Query methods for all data types
- Supports efficient lookups and filtering

### API Layer

**OperationAPI** (`src/api/operationApi.ts`)
- High-level interface for operation tracking
- Methods for recording activities
- Configuration of expected runtimes
- Deviation detection and reporting
- Frequent switching detection
- Operational trend analysis

### React Hooks

Custom hooks in `src/hooks/useOperationTracking.ts`:
- `useOperationCounts()`: Fetch all operation counts
- `useOperationCountBySwitchId()`: Get count for specific switch
- `useDeviations()`: Fetch all deviations
- `useDeviationsBySwitch()`: Get deviations for specific switch
- `useWeeklyReports()`: Fetch and generate reports
- `useFrequentSwitchingDetection()`: Detect frequent switching
- `useOperationalTrend()`: Analyze trends

### UI Components

**OperationCountsDisplay** (`src/components/OperationCountsDisplay.tsx`)
- Displays operation counts in table format
- Shows ON/OFF event counts
- Displays total operations and ON duration

**DeviationDisplay** (`src/components/DeviationDisplay.tsx`)
- Shows deviation records with type filtering
- Displays expected vs actual duration
- Severity and percentage difference indicators

**WeeklyReportDisplay** (`src/components/WeeklyReportDisplay.tsx`)
- Comprehensive weekly report dashboard
- Summary cards with key metrics
- Separate tables for each deviation type
- Repeat deviation list
- Severity-based categorization

## Usage Examples

### Recording Switch Activity

```typescript
const activity: SwitchActivity = {
  id: "act-1",
  switchId: "sw1",
  eventType: "ON",
  timestamp: new Date().toISOString(),
  duration: 3600000, // 1 hour in milliseconds
};

await operationAPI.recordSwitchActivity(activity);
```

### Configuring Expected Runtime

```typescript
const runtime: ExpectedRuntime = {
  id: "runtime-1",
  switchId: "sw1",
  expectedDailyRuntimeMs: 3600000, // 1 hour
  timezone: "UTC",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

await operationAPI.configureExpectedRuntime(runtime);
```

### Detecting Deviations

```typescript
const deviations = await operationAPI.detectDeviations("day");

for (const deviation of deviations) {
  console.log(`${deviation.switchId}: ${deviation.deviationType}`);
}
```

### Generating Weekly Reports

```typescript
const weekStart = new Date(2026, 0, 1); // January 1, 2026
const report = await operationAPI.generateWeeklyReport(weekStart);

console.log(`Total Deviations: ${report.summary.totalDeviations}`);
console.log(`Critical Alerts: ${report.summary.criticalAlerts}`);
```

### Using React Hooks

```typescript
function MyComponent() {
  const { counts, loading, error, refetch } = useOperationCounts();

  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      <OperationCountsDisplay counts={counts} />
    </div>
  );
}
```

## Testing

### Unit Tests

Located in `src/services/__tests__/`:

**operationTracker.test.ts**
- Tests for operation counting
- Frequent switching detection
- Operational trend analysis

**deviationDetector.test.ts**
- Tests for deviation detection
- Weekly report generation
- Repeat deviation tracking

### Integration Tests

Located in `src/api/__tests__/`:

**operationApi.test.ts**
- End-to-end flow tests
- Activity recording to report generation
- Multiple switch scenarios
- All four report dimensions

Run tests with:
```bash
npm test
```

## Demo Page

Access the operation tracking demo at: `/operation-tracking`

Features:
- View operation counts for all switches
- Filter deviations by type
- Generate and view weekly reports
- Configure expected runtimes
- Record switch activities

## Data Persistence

Currently uses in-memory storage (`OperationRepository`). For production:

1. Replace `OperationRepository` with database-backed implementation
2. Implement persistence for:
   - Operation counts
   - Switch activities
   - Expected runtimes
   - Deviation records
   - Weekly reports

3. Add database migrations for schema
4. Implement data retention policies

## Performance Considerations

1. **Activity Storage**: Large number of activities could impact memory
   - Consider batch processing
   - Implement activity archival
   - Add pagination for historical queries

2. **Report Generation**: Weekly reports aggregate significant data
   - Cache computed reports
   - Use background jobs for report generation
   - Implement incremental report updates

3. **Deviation Detection**: Real-time detection on all activities
   - Batch detection by time period
   - Use indexed queries for efficiency
   - Consider event-driven architecture

## Future Enhancements

Out of scope for story #14, but worth noting:

1. **Email Alerts** for critical deviations
2. **WhatsApp Notifications** for high-severity alerts
3. **Energy Consumption Integration** for combined analysis
4. **Configurable Thresholds** per switch/zone/type
5. **Custom Report Date Ranges**
6. **Export to Excel/CSV** functionality
7. **Dashboard Visualization** with charts and graphs
8. **Historical Comparison** across multiple weeks/months
9. **Automatic Anomaly Detection** using ML
10. **Predictive Analysis** for expected deviations

## Acceptance Criteria - Met

- ✅ Admin can see operation counts per switch
- ✅ Deviation reports show which switches are over/under-utilized
- ✅ Weekly report identifies repeat/severe deviations
- ✅ Frequent-switching detection with configurable threshold
- ✅ Operational trend analysis implemented
- ✅ Expected daily runtime configuration per switch
- ✅ Four-dimensional deviation reporting

## Notes

1. Repository uses in-memory storage for demo purposes
2. All timestamps are ISO 8601 format
3. Durations are in milliseconds
4. All operations are synchronous (can be made async with database backend)
5. Error handling is basic but can be enhanced
6. Logging/monitoring not implemented (recommended for production)
