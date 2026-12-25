import { defaultResource, resourceFromAttributes } from '@opentelemetry/resources'
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'
import {
  ATTR_CONTAINER_ID,
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_INSTANCE_ID,
  ATTR_SERVICE_NAME,
} from '@opentelemetry/semantic-conventions'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-grpc'
import { metrics } from '@opentelemetry/api'
import { env } from '../utils/env.js'
import { hostname } from 'node:os'
import cluster from 'node:cluster'
import process from 'node:process'

const containerId = hostname()
const uniqueId = cluster.worker ? cluster.worker.id : process.pid
const instanceId = `${containerId}-${uniqueId}`

const resource = defaultResource().merge(
  resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'aguasoft',
    [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: env,
    [ATTR_SERVICE_INSTANCE_ID]: instanceId,
    [ATTR_CONTAINER_ID]: hostname(),
  }),
)

const metricExporter = new OTLPMetricExporter()

const metricReader = new PeriodicExportingMetricReader({
  exporter: metricExporter,
  exportIntervalMillis: 15_000, // 15s, matching default prometheus scraping interval
})

const meterProvider = new MeterProvider({
  resource: resource,
  readers: [metricReader],
})

metrics.setGlobalMeterProvider(meterProvider)
