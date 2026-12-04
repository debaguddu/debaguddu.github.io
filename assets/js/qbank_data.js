// Comprehensive Data Engineering Question Bank & Sample Projects
// 105 Curated Questions (7 Sections x 15 Qs: Core + Scenario-Based) + 15 Sample Projects

const QBANK_SECTIONS = [
  {
    id: 'azure',
    title: 'Azure Data Engineering',
    icon: 'fab fa-microsoft',
    subtitle: 'ADF · ADLS Gen2 · Synapse · Fabric · Azure Functions · Stream Analytics · Cosmos DB',
    core: [
      {
        q: 'What is the difference between Control Flow and Data Flow in Azure Data Factory (ADF)?',
        diff: 'Easy',
        simple: 'Think of <strong>Control Flow</strong> as the manager that decides <em>what runs and in what order</em> (copying a file, running a notebook, sending an alert). <strong>Data Flow</strong> is the worker that opens the data and <em>changes it</em> (filtering rows, joining tables, renaming columns) using Spark behind the scenes.',
        tip: 'For very large or complex transformations, most teams use ADF Control Flow for scheduling and Azure Databricks to transform.'
      },
      {
        q: 'Why do we use ADLS Gen2 instead of regular Azure Blob Storage for data lakes?',
        diff: 'Easy',
        simple: 'Regular Blob Storage treats folders like fake labels inside file names — renaming a folder with 10,000 files actually copies all 10,000 files one by one. <strong>ADLS Gen2</strong> adds a real folder system (Hierarchical Namespace), so folder renames and deletes happen instantly, and Spark reads data much faster.'
      },
      {
        q: 'What are Linked Services, Datasets, and Pipelines in ADF?',
        diff: 'Easy',
        simple: 'Think of cooking: a <strong>Linked Service</strong> is your grocery store address and login key (connection string to SQL or ADLS). A <strong>Dataset</strong> is the specific ingredient list (the exact table or folder path). A <strong>Pipeline</strong> is the recipe that runs steps in sequence.'
      },
      {
        q: 'What is an Integration Runtime (IR) in ADF, and when do you use Self-Hosted IR?',
        diff: 'Medium',
        simple: 'Integration Runtime is the computer engine that actually moves your data. Use <strong>Azure IR</strong> when both source and destination live in the public cloud. Use <strong>Self-Hosted IR</strong> when your database sits inside a private office server (on-premises) or private VNet that Azure cannot reach directly.'
      },
      {
        q: 'What is the difference between a Schedule Trigger and a Tumbling Window Trigger in ADF?',
        diff: 'Medium',
        simple: 'A <strong>Schedule Trigger</strong> is like an alarm clock — it fires every day at 8 AM, with no memory of past runs. A <strong>Tumbling Window Trigger</strong> cuts time into fixed back-to-back slices (e.g., 1–2 PM, 2–3 PM), remembers whether each slice succeeded, and automatically retries missed slices or waits on prior slices.'
      },
      {
        q: 'What is Microsoft Fabric and OneLake in simple words?',
        diff: 'Medium',
        simple: 'Before Fabric, you had to connect ADF, Synapse, Databricks, and Power BI separately. <strong>Microsoft Fabric</strong> puts Data Engineering, Warehousing, Real-Time Analytics, and Power BI under one roof, all reading from <strong>OneLake</strong> — a single shared "OneDrive for data" stored in Delta Parquet format so you don’t copy data across tools.'
      },
      {
        q: 'When should you use Lookup vs. Get Metadata activity in ADF?',
        diff: 'Easy',
        simple: '<strong>Get Metadata</strong> checks <em>file/folder properties</em> (does the file exist, how big is it, what files are in this folder?). <strong>Lookup</strong> actually opens a file or SQL table and <em>reads the rows inside</em> (like reading a list of 50 table names from a config table).'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Your ADF Copy activity keeps failing intermittently due to network blips. How do you make it fault-tolerant?',
        diff: 'Easy',
        simple: 'Don’t let a 5-second network hiccup kill a 1-hour pipeline. Tell ADF to try again automatically, and alert the team only if all retries fail.',
        steps: [
          'In the Copy Activity <strong>Settings</strong> tab, set <strong>Retry = 3</strong> and <strong>Retry interval = 30 seconds</strong>.',
          'Connect the red <strong>Failure arrow</strong> to a Web/Logic App activity to send a Teams or Email alert with the error message.',
          'Use incremental watermark loading so reruns only copy new or missed data.'
        ]
      },
      {
        q: 'Scenario: You need to ingest 50+ SQL Server tables into ADLS Gen2 every night. How do you avoid building 50 pipelines?',
        diff: 'Medium',
        simple: 'Build <strong>one metadata-driven pipeline</strong>. Keep a small table in Azure SQL listing all 50 table names, target folders, and last-loaded timestamps.',
        steps: [
          '<strong>Lookup Activity:</strong> Reads all active rows from the control table.',
          '<strong>ForEach Activity:</strong> Loops over all 50 tables in parallel (e.g., Batch count = 10).',
          '<strong>Dynamic Copy Activity:</strong> Uses <code class="inline">@item().tableName</code> parameters to copy only new rows since the watermark, then updates the watermark.'
        ],
        tip: 'Adding a 51st table takes 1 SQL INSERT — zero pipeline changes!'
      },
      {
        q: 'Scenario: Multiple files arrive in ADLS throughout the day. How do you trigger ADF automatically and skip duplicate files?',
        diff: 'Medium',
        simple: 'Use an <strong>Event-Based Trigger</strong> (fires on Blob Created) paired with a simple log table that remembers every file name or checksum already processed.',
        steps: [
          'Create a Storage Event Trigger listening to <code class="inline">BlobCreated</code> on your landing folder.',
          'At the start of the pipeline, run a Lookup on your audit table for that <code class="inline">file_name</code> / MD5 hash.',
          'Use an <strong>If Condition</strong>: if already processed, skip cleanly; otherwise process and log it as completed.'
        ]
      },
      {
        q: 'Scenario: You need to migrate 50 TB from an on-premises server to ADLS Gen2. Doing it over office internet will take weeks. What do you do?',
        diff: 'Medium',
        simple: 'Don’t push 50 TB through a slow office network! Ship physical encrypted drives using <strong>Azure Data Box</strong> for the initial bulk load, then use ADF Self-Hosted IR for small daily updates.',
        steps: [
          'Order an <strong>Azure Data Box</strong>, copy the 50 TB locally, and ship it back to the Microsoft data center.',
          'Once Microsoft loads the bulk history into ADLS Gen2, turn on daily incremental pipelines via ADF + Self-Hosted IR.'
        ]
      },
      {
        q: 'Scenario: In Azure Synapse Dedicated SQL Pool, queries on a huge sales table keep getting slower. How do you tune it?',
        diff: 'Hard',
        simple: 'Synapse splits data across 60 mini-databases (distributions). If most data lands in 2 distributions while 58 sit idle, queries crawl.',
        steps: [
          'Choose <strong>HASH distribution</strong> on the main join key (like <code class="inline">CustomerID</code>) for huge fact tables, and <strong>REPLICATE</strong> for small dimension tables.',
          'Partition by <strong>Date</strong> so queries filtering last month skip older years.',
          'Run <code class="inline">UPDATE STATISTICS</code> regularly and watch for skewed data with <code class="inline">DBCC PDW_SHOWSPACEUSED</code>.'
        ]
      },
      {
        q: 'Scenario: Your Azure Function keeps slowing down on first request (cold start) and times out on a long API call. How do you fix both?',
        diff: 'Medium',
        simple: 'On the free Consumption plan, Azure puts idle Functions to sleep and gives them a strict timeout. Move steady workloads to a warm plan or decouple long work with a queue.',
        steps: [
          'Switch to the <strong>Premium Plan</strong> (keeps warm instances ready with zero cold start) or add a lightweight 5-minute warm-up timer.',
          'Move heavy/long steps into a <strong>Durable Function</strong> or drop a message onto <strong>Azure Queue / Service Bus</strong> so the Function returns fast.'
        ]
      },
      {
        q: 'Scenario: Azure Stream Analytics is dropping or lagging behind on IoT device events during peak hours. How do you fix it?',
        diff: 'Hard',
        simple: 'Your stream pipe is narrower than the incoming firehose of data. Widen the pipe on both the input (Event Hubs) and processing (Streaming Units) sides.',
        steps: [
          'Increase <strong>Streaming Units (SUs)</strong> in Stream Analytics and use <code class="inline">PARTITION BY PartitionId</code> in your query so workers process partitions in parallel.',
          'Check Event Hubs partition count — if you have 32 partitions, Stream Analytics can parallelize up to 32 threads cleanly.',
          'Check output sink throttling (e.g., writing to Azure SQL row-by-row instead of batched writes).'
        ]
      },
      {
        q: 'Scenario: You need to monitor ADF and Synapse failures in real time and notify support before business users complain.',
        diff: 'Easy',
        simple: 'Send ADF and Synapse logs into <strong>Azure Log Analytics</strong>, query failures with simple KQL, and connect Power BI or Azure Monitor Alerts.',
        steps: [
          'Enable <strong>Diagnostic Settings</strong> on ADF/Synapse to stream <code class="inline">PipelineRuns</code> and <code class="inline">ActivityRuns</code> to Log Analytics.',
          'Set an <strong>Azure Monitor Alert Rule</strong> on failed runs calling a Logic App for Teams/Email/PagerDuty notifications.'
        ]
      }
    ]
  },
  {
    id: 'aws',
    title: 'AWS Data Engineering',
    icon: 'fab fa-aws',
    subtitle: 'Glue · Lambda · S3 · Athena · Redshift · EMR · DynamoDB · Step Functions',
    core: [
      {
        q: 'How do Amazon S3, AWS Glue Data Catalog, and Amazon Athena work together?',
        diff: 'Easy',
        simple: 'Think of <strong>S3</strong> as your bookshelf holding raw files, <strong>Glue Data Catalog</strong> as the library index card describing column names and file paths, and <strong>Athena</strong> as the reader that runs plain SQL directly on S3 without spinning up any database.'
      },
      {
        q: 'When should you use AWS Lambda vs. AWS Glue for data processing?',
        diff: 'Easy',
        simple: '<strong>AWS Lambda</strong> is a sprinter — perfect for fast tasks under 15 minutes on small payloads (triggering jobs, checking a file header, sending alerts). <strong>AWS Glue</strong> is a cargo truck — built on Spark to clean and join gigabytes or terabytes in parallel.'
      },
      {
        q: 'Why is storing data in Parquet better than CSV on Amazon S3?',
        diff: 'Easy',
        simple: 'CSV stores data row by row as plain text, forcing Athena to read every byte even if you only pick 2 out of 50 columns. <strong>Parquet</strong> stores data by column and compresses it — shrinking files up to 80% and cutting Athena costs dramatically (since Athena charges per GB scanned).'
      },
      {
        q: 'What is a Glue Crawler, and when should you avoid running it on every job?',
        diff: 'Medium',
        simple: 'A <strong>Glue Crawler</strong> peeks at your S3 files and automatically guesses the schema and registers partitions in Glue Catalog. Avoid running it blindly on millions of small files every hour — it gets slow and expensive. Instead, register known partitions via <code class="inline">MSCK REPAIR</code>, Athena <code class="inline">ALTER TABLE ADD PARTITION</code>, or <strong>Partition Projection</strong>.'
      },
      {
        q: 'Explain Redshift Distribution Styles (KEY, ALL, EVEN) in plain English.',
        diff: 'Medium',
        simple: 'Redshift splits tables across multiple compute nodes. <strong>KEY</strong> puts rows with the same join ID on the same node (great for big table joins). <strong>ALL</strong> puts a full copy of a small lookup table on every node (zero network shuffle). <strong>EVEN</strong> spreads rows round-robin when there is no clear join column.'
      },
      {
        q: 'What is the difference between AWS Step Functions Standard vs. Express Workflows?',
        diff: 'Medium',
        simple: '<strong>Standard Workflows</strong> remember exact state for up to 1 year and guarantee "exactly-once" steps — use them for long ETL pipelines (Glue, EMR, Redshift). <strong>Express Workflows</strong> run up to 5 minutes at huge scale for pennies — use them for high-volume, short API/event processing.'
      },
      {
        q: 'In Amazon EMR, what is the difference between Master, Core, and Task nodes?',
        diff: 'Medium',
        simple: '<strong>Master nodes</strong> are the coordinators (track jobs and cluster health). <strong>Core nodes</strong> both run Spark tasks AND store HDFS data (keep these On-Demand so data isn’t lost). <strong>Task nodes</strong> only provide extra compute muscle — ideal for cheap <strong>Spot Instances</strong>.'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: A 2 GB file landed in S3, and your AWS Lambda timed out after 15 minutes. How do you redesign it?',
        diff: 'Easy',
        simple: 'Stop trying to process 2 GB inside Lambda. Turn Lambda into a 1-second <strong>traffic cop</strong> that hands the file off to AWS Glue or Step Functions.',
        steps: [
          'S3 upload triggers a tiny Lambda that validates the filename/path.',
          'Lambda starts an <strong>AWS Glue Job</strong> (or <strong>Step Functions</strong> pipeline) with that S3 path.',
          'Glue processes the 2 GB across Spark workers and writes partitioned Parquet to S3.'
        ]
      },
      {
        q: 'Scenario: Lambda gets triggered twice for the same S3 upload, causing duplicate rows. How do you prevent duplicates?',
        diff: 'Medium',
        simple: 'S3 events are "at-least-once", so occasional duplicates are normal. Make your pipeline <strong>idempotent</strong> (safe to run twice without double-writing).',
        steps: [
          'Record each processed S3 key + <code class="inline">eTag</code> in a <strong>DynamoDB</strong> table with a conditional write (<code class="inline">attribute_not_exists</code>).',
          'Or write output to a deterministic partition path (overwrite mode) or use <code class="inline">MERGE</code> in Iceberg/Delta/Redshift.'
        ]
      },
      {
        q: 'Scenario: Your S3 bucket has millions of small files, making Glue Crawlers and Athena super slow. How do you fix it?',
        diff: 'Medium',
        simple: 'Opening 100,000 tiny 10 KB files takes 100x longer than opening 100 files of 100 MB each ("the small file problem").',
        steps: [
          'Run a compaction Glue/Spark job with <code class="inline">coalesce()</code> or <code class="inline">maxRecordsPerFile</code> to target <strong>128 MB – 512 MB</strong> Parquet files.',
          'Enable <strong>S3 Lifecycle rules</strong> to move old raw files to Glacier/Intelligent-Tiering and delete temp files.',
          'Use <strong>Athena Partition Projection</strong> so Athena calculates partitions without scanning Glue Catalog.'
        ]
      },
      {
        q: 'Scenario: Redshift reports take 2x longer as data grew, even though CPU and memory look fine. How do you diagnose and fix it?',
        diff: 'Hard',
        simple: 'When CPU is low but queries are slow, Redshift is either scanning too many disk blocks or shuffling huge data across nodes.',
        steps: [
          'Check <code class="inline">SVL_QUERY_SUMMARY</code> / <code class="inline">STL_ALERT_EVENT_LOG</code> for broadcast/skew alerts.',
          'Align <strong>DISTKEY</strong> on the top joined columns and set <strong>SORTKEY</strong> on the date filter column.',
          'Run <code class="inline">VACUUM</code> and <code class="inline">ANALYZE</code> (or verify automatic table optimization is on) to reclaim deleted rows and refresh stats.'
        ]
      },
      {
        q: 'Scenario: Redshift disk space hit 99% full even though no large data was loaded today. Why and how do you fix it?',
        diff: 'Hard',
        simple: 'When rows are updated or deleted in Redshift, old copies aren’t erased immediately — they stay marked as deleted ("ghost rows") until vacuumed, or a bad cross-join query filled temporary spill space.',
        steps: [
          'Check <code class="inline">STV_BLOCKLIST</code> / <code class="inline">SVV_TABLE_INFO</code> for high unsorted/deleted percentages and run <code class="inline">VACUUM DELETE ONLY</code>.',
          'Check <code class="inline">STV_SESSIONS</code> for runaway queries creating giant temporary tables on disk.'
        ]
      },
      {
        q: 'Scenario: A DynamoDB table is getting throttled even though total traffic is below provisioned capacity. What happened?',
        diff: 'Hard',
        simple: 'You have a <strong>Hot Partition</strong> — 90% of requests are hitting one single partition key (like <code class="inline">country = "US"</code> or one celebrity user ID), maxing out that single physical shard.',
        steps: [
          'Pick a high-cardinality partition key (like <code class="inline">user_id</code> or <code class="inline">order_id</code>) that spreads reads/writes evenly.',
          'If one key must take massive writes, add a random suffix (<code class="inline">key#0</code> .. <code class="inline">key#9</code>) — called <strong>write sharding</strong>.',
          'Put <strong>DAX</strong> (DynamoDB Accelerator) in front for heavy repeated reads.'
        ]
      },
      {
        q: 'Scenario: Some malformed "poison-pill" JSON events keep crashing your Lambda/Kinesis pipeline in an infinite retry loop.',
        diff: 'Medium',
        simple: 'One bad record shouldn’t block a million good records. Isolate bad records into a side bucket/queue so the main pipeline keeps moving.',
        steps: [
          'Configure a <strong>Dead-Letter Queue (DLQ)</strong> / On-Failure destination (SQS or S3) on the Lambda event source mapping.',
          'Set <code class="inline">BisectBatchOnFunctionError = true</code> for Kinesis so AWS splits batches in half to isolate the single bad record.',
          'Alert the team on DLQ messages so they can inspect, fix, and replay them safely.'
        ]
      },
      {
        q: 'Scenario: How do you build a single reusable Data Quality framework across multiple AWS Lambda and Glue pipelines?',
        diff: 'Hard',
        simple: 'Package your validation rules once as a shared <strong>Python wheel (<code class="inline">.whl</code>)</strong> instead of duplicating validation code in every repo.',
        steps: [
          'Build a modular Python package (<code class="inline">.whl</code>) checking nulls, schemas, ranges, and duplicates, hosted in S3 / ECR / CodeArtifact.',
          'Import it inline inside Lambda and Glue Notebooks before writing final tables.',
          'Write failed records to a quarantine S3 path and track ticket status in <strong>DynamoDB</strong> until resolved.'
        ]
      }
    ]
  },
  {
    id: 'gcp',
    title: 'GCP Data Engineering',
    icon: 'fab fa-google',
    subtitle: 'BigQuery · Dataflow · Pub/Sub · Dataproc · Cloud Composer · GCS · Bigtable',
    core: [
      {
        q: 'Why is Google BigQuery so fast at scanning terabytes without managing servers or indexes?',
        diff: 'Easy',
        simple: 'BigQuery separates <strong>storage</strong> (Colossus) from <strong>compute</strong> (Dremel). When you run a SQL query, Google borrows thousands of temporary CPU slots to read only the needed columns in parallel, then returns the slots immediately — no servers or traditional B-tree indexes needed.'
      },
      {
        q: 'What is the difference between Partitioning and Clustering in BigQuery?',
        diff: 'Easy',
        simple: '<strong>Partitioning</strong> splits a huge table into separate daily or monthly drawers (by Date or Integer range). <strong>Clustering</strong> sorts the data inside each drawer by up to 4 columns (like <code class="inline">region</code>, <code class="inline">customer_id</code>). Together, BigQuery skips almost all irrelevant data.'
      },
      {
        q: 'When should you choose Cloud Dataflow vs. Cloud Dataproc?',
        diff: 'Medium',
        simple: 'Choose <strong>Dataproc</strong> (managed Hadoop/Spark) when you already have Spark/Hive code and want to migrate fast with minimal changes. Choose <strong>Dataflow</strong> (serverless Apache Beam) when you want zero cluster tuning and one codebase for both batch and real-time streaming.'
      },
      {
        q: 'What are Nested & Repeated fields (STRUCT & ARRAY) in BigQuery, and why use them?',
        diff: 'Medium',
        simple: 'Instead of splitting an Order and its 5 Line Items into two separate tables and doing slow <code class="inline">JOIN</code>s every time, BigQuery lets you store the 5 items right inside the Order row as an <code class="inline">ARRAY&lt;STRUCT&gt;</code> — making queries much faster while still keeping clean structure using <code class="inline">UNNEST()</code>.'
      },
      {
        q: 'How does Cloud Pub/Sub work in simple terms?',
        diff: 'Easy',
        simple: 'Think of <strong>Pub/Sub</strong> as a super-reliable post office. Producers drop messages onto a <strong>Topic</strong> without caring who reads them. Each consumer team creates its own <strong>Subscription</strong> and reads at its own speed without affecting others.'
      },
      {
        q: 'What is Cloud Composer, and when do you use it vs. Dataflow?',
        diff: 'Medium',
        simple: '<strong>Cloud Composer</strong> is managed Apache Airflow — it’s the <em>conductor</em> that decides when jobs run and in what order (e.g., wait for GCS file → trigger Dataproc → run BigQuery SQL → send Slack alert). <strong>Dataflow</strong> is the <em>musician</em> that actually transforms the data row-by-row.'
      },
      {
        q: 'What is the <code class="inline">QUALIFY</code> clause in BigQuery SQL?',
        diff: 'Easy',
        simple: '<code class="inline">QUALIFY</code> lets you filter directly on a window function like <code class="inline">ROW_NUMBER()</code> without wrapping your query in an extra CTE or subquery — saving lines of code when deduplicating!'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Analysts keep running <code class="inline">SELECT *</code> on a 20 TB BigQuery table, causing huge bills. How do you stop this?',
        diff: 'Medium',
        simple: 'BigQuery On-Demand charges per byte scanned, so <code class="inline">SELECT *</code> scans all columns across all years.',
        steps: [
          'Enable <strong>Require partition filter</strong> on big tables so queries without <code class="inline">WHERE date = ...</code> are blocked automatically.',
          'Create <strong>Materialized Views</strong> or narrow reporting views selecting only needed columns.',
          'Set per-user daily byte quotas or switch predictable heavy workloads to <strong>BigQuery Editions (Slot Reservations)</strong>.'
        ]
      },
      {
        q: 'Scenario: A Pub/Sub → Dataflow → BigQuery pipeline creates duplicate rows when messages retry. How do you fix it?',
        diff: 'Medium',
        simple: 'Pub/Sub uses "at-least-once" delivery, meaning retries can send the same message twice. Design the pipeline so duplicates have no effect.',
        steps: [
          'Include a unique <code class="inline">event_id</code> in every message.',
          'Use Dataflow’s <code class="inline">BigQueryIO</code> with Storage Write API exactly-once mode, OR stage raw rows and run a deduplicating <code class="inline">MERGE</code> / <code class="inline">QUALIFY ROW_NUMBER() = 1</code> into the final table.'
        ]
      },
      {
        q: 'Scenario: IoT events sometimes arrive 30 minutes late to your streaming Dataflow pipeline and get dropped. How do you handle late data?',
        diff: 'Hard',
        simple: 'Streaming pipelines close time windows based on a <strong>Watermark</strong> (estimated progress of event time). If an event arrives after the window closes, it gets dropped unless you allow extra grace time.',
        steps: [
          'Configure <code class="inline">.withAllowedLateness(Duration.standardMinutes(45))</code> on your Beam window.',
          'Set accumulation mode (<code class="inline">accumulatingFiredPanes</code>) to emit updated totals when late events arrive.',
          'Route ultra-late records (past 45 min) to a BigQuery/GCS side-output for audit.'
        ]
      },
      {
        q: 'Scenario: You want Spark ETL jobs on Dataproc without paying for an idle cluster 24/7. What is the best pattern?',
        diff: 'Easy',
        simple: 'Use <strong>Ephemeral Dataproc Clusters</strong> or <strong>Dataproc Serverless</strong> — spin up compute only when a job runs, store data/metadata outside in GCS and BigQuery/Metastore, and shut down immediately.',
        steps: [
          'Keep all input/output in <strong>Google Cloud Storage (GCS)</strong> (never HDFS) so nothing is lost when the cluster turns off.',
          'Trigger jobs via <strong>Cloud Composer</strong> (<code class="inline">DataprocCreateClusterOperator</code> → run Spark → <code class="inline">DataprocDeleteClusterOperator</code>) or use Dataproc Serverless batches.'
        ]
      },
      {
        q: 'Scenario: Your Composer (Airflow) DAG needs to pass a large 500 MB dataset from Task A to Task B. Should you use XCom?',
        diff: 'Medium',
        simple: 'Never! <strong>XCom</strong> stores data inside Airflow’s small metadata database — pushing 500 MB through XCom will crash Airflow.',
        steps: [
          'Have Task A write the 500 MB dataset to a <strong>GCS bucket</strong> path.',
          'Pass only the tiny GCS file path string (<code class="inline">gs://bucket/run_123/data.parquet</code>) through XCom to Task B.'
        ]
      },
      {
        q: 'Scenario: A BigQuery table is hitting the 4,000-partition limit because it uses hourly partitioning over several years. How do you fix it?',
        diff: 'Medium',
        simple: 'BigQuery caps tables at 4,000 partitions (about 10.9 years of daily partitions, but only 166 days of hourly partitions!).',
        steps: [
          'Change partitioning granularity from <code class="inline">HOUR</code> to <code class="inline">DAY</code> or <code class="inline">MONTH</code>.',
          'Use <strong>Clustering</strong> on the timestamp/hour column inside each daily partition so hour-level queries stay super fast without hitting partition limits.'
        ]
      },
      {
        q: 'Scenario: A compliance team wants to hide customer email and phone columns in BigQuery from junior analysts while letting leads see them.',
        diff: 'Easy',
        simple: 'Don’t maintain two separate copies of the table! Use <strong>BigQuery Column-Level Security &amp; Dynamic Data Masking</strong>.',
        steps: [
          'Create a <strong>Policy Tag</strong> in Data Catalog/Dataplex (e.g., <code class="inline">PII_Email</code>) and attach it to the email column.',
          'Grant analysts a masking rule (shows <code class="inline">****@domain.com</code> or SHA256 hash) while leads get Fine-Grained Reader access.'
        ]
      }
    ]
  },
  {
    id: 'databricks',
    title: 'Databricks & Delta Lake',
    icon: 'fas fa-layer-group',
    subtitle: 'Delta Lake · Unity Catalog · Auto Loader · AQE · Liquid Clustering · Serverless',
    core: [
      {
        q: 'What is Delta Lake in simple words, and why is it better than plain Parquet?',
        diff: 'Easy',
        simple: 'Plain Parquet files have no safety net — if a Spark job crashes halfway, you get partial corrupt files, and updating one row means rewriting an entire folder. <strong>Delta Lake</strong> adds a smart transaction log (<code class="inline">_delta_log</code>) on top of Parquet so you get database-style <strong>ACID transactions</strong>, <code class="inline">MERGE</code>, and <strong>Time Travel</strong>.'
      },
      {
        q: 'What is Unity Catalog and what problem does it solve?',
        diff: 'Easy',
        simple: 'Previously, each Databricks workspace had isolated permissions and messy Hive tables. <strong>Unity Catalog</strong> gives you one central governance layer across all workspaces with a 3-level namespace (<code class="inline">catalog.schema.table</code>), centralized RBAC security, and automatic column-level lineage.'
      },
      {
        q: 'What is Databricks Auto Loader (<code class="inline">cloudFiles</code>), and why is it better than <code class="inline">spark.read</code>?',
        diff: 'Medium',
        simple: 'If your landing folder has 1 million files, normal Spark has to list all 1 million files every run just to find 10 new ones. <strong>Auto Loader</strong> remembers what it already loaded (via RocksDB state & cloud file notifications), handles new schema columns automatically, and only touches brand-new files.'
      },
      {
        q: 'Explain the Medallion Architecture (Bronze, Silver, Gold) with an example.',
        diff: 'Easy',
        simple: '<strong>Bronze</strong> = Raw inbox (exact copy of source JSON/CSV as it arrived, kept for replay). <strong>Silver</strong> = Clean kitchen (deduplicated, typed, null-checked, joined Delta tables). <strong>Gold</strong> = Plated meal (business KPIs, Star Schema fact &amp; dimension tables ready for Power BI).'
      },
      {
        q: 'What is Liquid Clustering (<code class="inline">CLUSTER BY</code>) vs. traditional Hive Partitioning + Z-ORDER?',
        diff: 'Medium',
        simple: 'Old <code class="inline">PARTITION BY</code> caused too many small files if you chose the wrong column, and changing it required rewriting the whole table. <strong>Liquid Clustering</strong> (<code class="inline">CLUSTER BY (customer_id, date)</code>) organizes data flexibly without rigid folders, avoids small files, and lets you change clustering keys anytime without rewriting old data.'
      },
      {
        q: 'What is <code class="inline">VACUUM</code> vs. Time Travel in Delta Lake?',
        diff: 'Medium',
        simple: 'When you update or delete in Delta Lake, old Parquet files stay behind so <strong>Time Travel</strong> (<code class="inline">VERSION AS OF</code>) can read past snapshots. <code class="inline">VACUUM</code> is the garbage collector that permanently deletes old unreferenced files (default retention: 7 days) to save cloud storage cost.'
      },
      {
        q: 'What are Databricks Serverless Clusters / Serverless SQL Warehouses?',
        diff: 'Easy',
        simple: 'With classic clusters, you wait 4–6 minutes for Azure VMs to boot and pay while they sit idle. <strong>Serverless</strong> gives you instant compute in ~5 seconds managed by Databricks, auto-scales up/down per query, and charges only for actual active runtime.'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Someone accidentally ran a bad <code class="inline">DELETE</code> without a <code class="inline">WHERE</code> clause on a production Delta table. How do you restore it?',
        diff: 'Easy',
        simple: 'Don’t panic — Delta Lake keeps previous snapshots! Inspect the commit history and roll back in one command.',
        code: 'DESCRIBE HISTORY prod.sales.orders;\nRESTORE TABLE prod.sales.orders TO VERSION AS OF 42;'
      },
      {
        q: 'Scenario: A Delta <code class="inline">MERGE</code> job on 500M rows takes 45 minutes. How do you optimize it under 5 minutes?',
        diff: 'Hard',
        simple: 'By default, <code class="inline">MERGE</code> scans the entire target table looking for matching IDs, then rewrites whole Parquet files even if only 1 row changed inside.',
        steps: [
          'Add a <strong>partition / date filter</strong> inside the <code class="inline">ON</code> clause (e.g., <code class="inline">AND target.order_date &gt;= current_date() - 7</code>) to skip old history.',
          'Enable <strong>Liquid Clustering</strong> or run <code class="inline">OPTIMIZE ... ZORDER BY (id)</code> on the merge key.',
          'Enable <strong>Deletion Vectors</strong> so updates mark changed rows softly instead of rewriting full files.'
        ]
      },
      {
        q: 'Scenario: Frequent micro-batch jobs created 50,000 tiny 2 MB Parquet files ("Small File Problem"). How do you fix it?',
        diff: 'Medium',
        simple: 'Reading 50,000 tiny files wastes huge time just opening and closing file handles.',
        steps: [
          'Turn on <code class="inline">delta.autoOptimize.optimizeWrite = true</code> and <code class="inline">autoCompact = true</code> on the table.',
          'Schedule <code class="inline">OPTIMIZE table_name</code> regularly to combine small files into ideal 128 MB–1 GB files.'
        ]
      },
      {
        q: 'Scenario: Your Databricks Spark job fails with <code class="inline">Driver OutOfMemoryError</code>. What caused it and how do you fix it?',
        diff: 'Medium',
        simple: 'The Driver is the single manager node with limited RAM. It crashes when someone pulls a giant dataset back to the Driver.',
        steps: [
          'Search code for <code class="inline">.collect()</code>, <code class="inline">.toPandas()</code>, or <code class="inline">broadcast()</code> on a huge table — replace <code class="inline">.collect()</code> with <code class="inline">.show(20)</code> or <code class="inline">.take(20)</code>.',
          'Use Spark’s distributed write directly to Delta/ADLS instead of bringing data to Pandas.'
        ]
      },
      {
        q: 'Scenario: You need to protect PII (SSN, email, phone) in Unity Catalog so analysts see masked values while HR sees full values.',
        diff: 'Medium',
        simple: 'Use Unity Catalog <strong>Column Masks</strong> and <strong>Row Filters</strong> — one table serves everyone safely without duplicating datasets.',
        code: 'CREATE FUNCTION mask_email(email STRING)\nRETURN CASE WHEN is_account_group_member(\'hr_team\') THEN email ELSE \'***@masked.com\' END;\n\nALTER TABLE prod.hr.employees ALTER COLUMN email SET MASK mask_email;'
      },
      {
        q: 'Scenario: How do you pass secrets (DB passwords, API keys) safely inside Databricks notebooks without hardcoding?',
        diff: 'Easy',
        simple: 'Store secrets in <strong>Azure Key Vault</strong>, link a Databricks Secret Scope to it, and read them via <code class="inline">dbutils.secrets.get()</code> — Databricks automatically prints <code class="inline">[REDACTED]</code> if anyone tries to print the secret.',
        code: 'db_password = dbutils.secrets.get(scope="kv-prod-scope", key="sql-admin-pwd")'
      },
      {
        q: 'Scenario: How do you deploy Databricks notebooks and jobs cleanly across Dev → QA → Prod?',
        diff: 'Hard',
        simple: 'Use <strong>Databricks Asset Bundles (DABs)</strong> with Git and Azure DevOps / GitHub Actions — treat notebooks, cluster configs, and job schedules as versioned code.',
        steps: [
          'Developers work on feature branches via Databricks Git Folders (Repos) and open Pull Requests.',
          'CI pipeline runs unit tests (<code class="inline">pytest</code>) on PySpark transformations.',
          'CD pipeline runs <code class="inline">databricks bundle deploy -t prod</code> using parameterized configs (target catalog, cluster size, Key Vault scope).'
        ]
      },
      {
        q: 'Scenario: A scheduled Databricks job needs to run incrementally using a date passed from Azure Data Factory. How do you wire it?',
        diff: 'Easy',
        simple: 'Use Databricks <strong>Widgets</strong> to receive parameters from ADF’s "Base Parameters" in the Databricks Notebook activity.',
        code: 'dbutils.widgets.text("run_date", "2026-01-01")\nrun_date = dbutils.widgets.get("run_date")'
      }
    ]
  },
  {
    id: 'sql',
    title: 'Hands-On SQL',
    icon: 'fas fa-database',
    subtitle: 'Window Functions · Deduplication · Gaps & Islands · Cohort Retention · Optimization',
    core: [
      {
        q: 'Explain the difference between ROW_NUMBER(), RANK(), and DENSE_RANK() with an example.',
        diff: 'Easy',
        simple: 'Suppose two employees tie for top salary ($100k) and one earns $90k:<br><strong>ROW_NUMBER()</strong> gives 1, 2, 3 (no ties, unique numbers).<br><strong>RANK()</strong> gives 1, 1, 3 (ties get 1, skips #2).<br><strong>DENSE_RANK()</strong> gives 1, 1, 2 (ties get 1, never skips numbers).'
      },
      {
        q: 'Find the 2nd highest salary in each department (handling ties properly).',
        diff: 'Easy',
        simple: 'Use <code class="inline">DENSE_RANK()</code> partitioned by department so ties for 1st place don’t hide the true 2nd highest salary.',
        code: 'WITH ranked AS (\n  SELECT dept_id, emp_name, salary,\n         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT dept_id, emp_name, salary FROM ranked WHERE rnk = 2;'
      },
      {
        q: 'What is the difference between WHERE and HAVING?',
        diff: 'Easy',
        simple: '<strong>WHERE</strong> filters <em>individual rows before</em> grouping happens. <strong>HAVING</strong> filters <em>grouped buckets after</em> <code class="inline">GROUP BY</code> and aggregates (like <code class="inline">HAVING COUNT(*) &gt; 5</code>).'
      },
      {
        q: 'Calculate a 7-day rolling sum and running total of daily sales.',
        diff: 'Medium',
        simple: 'Use window frames: <code class="inline">ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> looks at today plus the last 6 rows; <code class="inline">UNBOUNDED PRECEDING</code> sums from day 1.',
        code: 'SELECT sale_date, amount,\n       SUM(amount) OVER (ORDER BY sale_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d,\n       SUM(amount) OVER (ORDER BY sale_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total\nFROM daily_sales;'
      },
      {
        q: 'Find employees who earn more than their own manager (Self-Join).',
        diff: 'Easy',
        simple: 'Join the <code class="inline">employees</code> table to itself — matching each employee’s <code class="inline">manager_id</code> to their manager’s <code class="inline">emp_id</code>.',
        code: 'SELECT e.emp_name AS employee, e.salary, m.emp_name AS manager, m.salary AS mgr_salary\nFROM employees e\nJOIN employees m ON e.manager_id = m.emp_id\nWHERE e.salary > m.salary;'
      },
      {
        q: 'Calculate Month-over-Month (MoM) revenue growth % using LAG().',
        diff: 'Medium',
        simple: '<code class="inline">LAG()</code> peeks at the previous row (last month’s revenue) without needing a complex self-join.',
        code: 'WITH monthly AS (\n  SELECT DATE_TRUNC(\'month\', order_date) AS mth, SUM(amount) AS rev\n  FROM orders GROUP BY 1\n)\nSELECT mth, rev,\n       ROUND((rev - LAG(rev) OVER (ORDER BY mth)) * 100.0 / NULLIF(LAG(rev) OVER (ORDER BY mth), 0), 2) AS mom_pct\nFROM monthly;'
      },
      {
        q: 'What is the difference between UNION and UNION ALL, and which is faster?',
        diff: 'Easy',
        simple: '<strong>UNION ALL</strong> simply stacks two result sets together — super fast. <strong>UNION</strong> stacks them AND sorts everything to remove duplicates — much slower. Always use <code class="inline">UNION ALL</code> unless you actually need deduplication.'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Your orders table received duplicate rows from an API retry. Keep only the latest record per <code class="inline">order_id</code>.',
        diff: 'Medium',
        simple: 'Partition by <code class="inline">order_id</code>, sort newest timestamp first, number them 1, 2, 3, and keep only row #1.',
        code: 'WITH dedup AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) AS rn\n  FROM raw_orders\n)\nSELECT * FROM dedup WHERE rn = 1;'
      },
      {
        q: 'Scenario: Find users who logged in for 3 or more consecutive days (Gaps &amp; Islands problem).',
        diff: 'Hard',
        simple: 'Subtract the row number (1, 2, 3...) from each login date! Consecutive dates (May 10, May 11, May 12) minus (1, 2, 3) all produce the <strong>exact same anchor date</strong> (May 9), so grouping by that anchor finds streaks instantly.',
        code: 'WITH d AS (SELECT DISTINCT user_id, CAST(login_ts AS DATE) AS dt FROM logins),\ng AS (SELECT user_id, dt, DATEADD(day, -ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt), dt) AS grp FROM d)\nSELECT DISTINCT user_id FROM g GROUP BY user_id, grp HAVING COUNT(*) >= 3;'
      },
      {
        q: 'Scenario: Find customers who purchased in January 2026 AND February 2026, OR customers who never placed an order.',
        diff: 'Medium',
        simple: 'Use <code class="inline">LEFT JOIN ... WHERE o.customer_id IS NULL</code> (or <code class="inline">NOT EXISTS</code>) to find missing matches safely — avoid <code class="inline">NOT IN</code> because a single <code class="inline">NULL</code> breaks it!',
        code: '-- Customers with zero orders (safe even with NULLs):\nSELECT c.customer_id, c.name\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nWHERE o.customer_id IS NULL;'
      },
      {
        q: 'Scenario: Your table has 1 row per transaction with <code class="inline">category</code> and <code class="inline">amount</code>. Pivot categories into separate columns (Electronics, Clothing, Food).',
        diff: 'Medium',
        simple: 'Use conditional aggregation (<code class="inline">SUM(CASE WHEN ...)</code>) — it works in every SQL database (Postgres, SQL Server, BigQuery, Spark SQL).',
        code: 'SELECT order_month,\n       SUM(CASE WHEN category = \'Electronics\' THEN amount ELSE 0 END) AS electronics_sales,\n       SUM(CASE WHEN category = \'Clothing\'    THEN amount ELSE 0 END) AS clothing_sales,\n       SUM(CASE WHEN category = \'Food\'        THEN amount ELSE 0 END) AS food_sales\nFROM sales\nGROUP BY order_month;'
      },
      {
        q: 'Scenario: Find the median (50th percentile) order value without using a built-in median function.',
        diff: 'Hard',
        simple: 'Sort values ascending with <code class="inline">ROW_NUMBER()</code> and count total rows <code class="inline">N</code>, then average the middle row(s).',
        code: 'WITH ordered AS (\n  SELECT amount,\n         ROW_NUMBER() OVER (ORDER BY amount) AS rn,\n         COUNT(*) OVER () AS cnt\n  FROM orders\n)\nSELECT AVG(amount * 1.0) AS median_amount\nFROM ordered\nWHERE rn IN ((cnt + 1) / 2, (cnt + 2) / 2);'
      },
      {
        q: 'Scenario: Given a table of user sessions with <code class="inline">start_time</code> and <code class="inline">end_time</code>, find the maximum number of concurrent users online at the same time.',
        diff: 'Hard',
        simple: 'Turn every login into <code class="inline">+1</code> event and every logout into <code class="inline">-1</code> event, sort by timestamp, and take the max running sum!',
        code: 'WITH events AS (\n  SELECT start_time AS ts,  1 AS delta FROM sessions\n  UNION ALL\n  SELECT end_time   AS ts, -1 AS delta FROM sessions\n),\nrunning AS (\n  SELECT ts, SUM(delta) OVER (ORDER BY ts, delta DESC) AS active_users FROM events\n)\nSELECT MAX(active_users) AS peak_concurrent FROM running;'
      },
      {
        q: 'Scenario: A query filtering <code class="inline">WHERE YEAR(order_date) = 2026</code> is doing a full table scan even though <code class="inline">order_date</code> is indexed/partitioned. Why?',
        diff: 'Medium',
        simple: 'Wrapping a column inside a function like <code class="inline">YEAR(order_date)</code> prevents the database from using the index or partition pruning. Write a range filter instead!',
        code: '-- Slow (non-SARGable): WHERE YEAR(order_date) = 2026\n-- Fast (uses index & partitions):\nWHERE order_date >= \'2026-01-01\' AND order_date < \'2027-01-01\''
      },
      {
        q: 'Scenario: Merge incremental updates from a staging table into a target table while preserving SCD Type 2 history.',
        diff: 'Hard',
        simple: 'Close the old active row (<code class="inline">is_current = 0, end_date = today</code>) when attributes change, and insert the new version as active (<code class="inline">is_current = 1</code>).',
        tip: 'See Question 10 in the Databricks Masterclass for full Spark SQL & PySpark SCD Type 2 code!'
      }
    ]
  },
  {
    id: 'pyspark',
    title: 'Hands-On PySpark',
    icon: 'fas fa-fire',
    subtitle: 'Transformations · Windowing · Joins · Skew · Explode · Corrupt Records',
    core: [
      {
        q: 'Why is PySpark DataFrame faster than RDD?',
        diff: 'Easy',
        simple: 'RDDs are like black boxes — Spark can’t peek inside your Python lambda function, so it runs them slowly line by line. <strong>DataFrames</strong> use Spark’s <strong>Catalyst Optimizer</strong> (rewrites your query into the fastest plan) and <strong>Tungsten</strong> (packs data tightly in off-heap binary memory).'
      },
      {
        q: 'Explain Narrow vs. Wide Transformations in PySpark.',
        diff: 'Easy',
        simple: '<strong>Narrow</strong> (<code class="inline">filter</code>, <code class="inline">select</code>, <code class="inline">withColumn</code>): each worker processes its own chunk without talking to other workers (fast!). <strong>Wide</strong> (<code class="inline">groupBy</code>, <code class="inline">join</code>, <code class="inline">distinct</code>): workers must swap data across the network (called a <strong>Shuffle</strong> — slower!).'
      },
      {
        q: 'What is the difference between <code class="inline">repartition()</code> and <code class="inline">coalesce()</code>?',
        diff: 'Easy',
        simple: '<code class="inline">repartition(N)</code> reshuffles all data evenly across the network to create N equal partitions (can increase or decrease). <code class="inline">coalesce(N)</code> only merges existing partitions locally without a full network shuffle — ideal for shrinking 500 small output files down to 10.'
      },
      {
        q: 'What is the difference between <code class="inline">cache()</code> and <code class="inline">persist()</code>?',
        diff: 'Medium',
        simple: 'Both keep a DataFrame saved so Spark doesn’t recompute it twice. <code class="inline">cache()</code> is just shorthand for <code class="inline">persist(MEMORY_AND_DISK)</code>. <code class="inline">persist()</code> lets you pick exact storage levels like <code class="inline">DISK_ONLY</code> or <code class="inline">MEMORY_ONLY_SER</code>. Always call <code class="inline">.unpersist()</code> when done!'
      },
      {
        q: 'Why should you avoid Python UDFs in PySpark when built-in functions exist?',
        diff: 'Medium',
        simple: 'Spark runs inside Java (JVM). Every time you call a normal Python UDF, Spark has to convert each row from JVM to Python, run it one row at a time, and convert it back — killing speed. Built-in <code class="inline">pyspark.sql.functions</code> run natively inside Spark at 10x–100x the speed (or use Pandas Vectorized UDFs if custom Python is unavoidable).'
      },
      {
        q: 'Find the top 5 most frequent words in a large text file using PySpark.',
        diff: 'Easy',
        simple: 'Split each line into words, turn each word into its own row with <code class="inline">explode()</code>, group and count.',
        code: 'from pyspark.sql.functions import explode, split, lower, col, desc\n\ntop5 = (\n    spark.read.text("/raw/book.txt")\n    .select(explode(split(lower(col("value")), r"\\s+")).alias("word"))\n    .filter(col("word") != "")\n    .groupBy("word").count()\n    .orderBy(desc("count")).limit(5)\n)'
      },
      {
        q: 'Calculate a running total per stock symbol in PySpark.',
        diff: 'Medium',
        simple: 'Use a Window partitioned by symbol, ordered by date, summing from the start up to the current row.',
        code: 'from pyspark.sql.window import Window\nfrom pyspark.sql.functions import sum as _sum\n\nw = Window.partitionBy("symbol").orderBy("trade_date").rowsBetween(Window.unboundedPreceding, 0)\ndf_out = df.withColumn("running_total", _sum("volume").over(w))'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Deduplicate a DataFrame keeping only the latest record per <code class="inline">customer_id</code> based on <code class="inline">updated_at</code>.',
        diff: 'Medium',
        simple: 'Assign <code class="inline">row_number()</code> ordered by <code class="inline">updated_at DESC</code> per customer and keep row 1.',
        code: 'from pyspark.sql.window import Window\nfrom pyspark.sql.functions import row_number, col\n\nw = Window.partitionBy("customer_id").orderBy(col("updated_at").desc())\ndf_clean = df.withColumn("rn", row_number().over(w)).filter(col("rn") == 1).drop("rn")'
      },
      {
        q: 'Scenario: A daily JSON file has nested arrays and some corrupt lines. How do you flatten valid records and quarantine bad lines?',
        diff: 'Medium',
        simple: 'Read with <code class="inline">PERMISSIVE</code> mode + <code class="inline">_corrupt_record</code> to isolate broken lines, then use <code class="inline">explode()</code> on arrays.',
        code: 'df = spark.read.option("mode", "PERMISSIVE").option("columnNameOfCorruptRecord", "_corrupt").schema(schema).json("/raw/")\nbad_df  = df.filter(col("_corrupt").isNotNull())\ngood_df = df.filter(col("_corrupt").isNull()).drop("_corrupt").withColumn("item", explode("items"))'
      },
      {
        q: 'Scenario: A PySpark join gets stuck at 99% on the final 2 tasks because 80% of rows have <code class="inline">key = NULL</code> or <code class="inline">"UNKNOWN"</code>. How do you fix it?',
        diff: 'Hard',
        simple: 'That’s <strong>Data Skew</strong> — 1 executor gets stuck doing 80% of the work. Broadcast the small table, or add a random "salt" (0–9) to split the giant key across 10 workers.',
        code: 'from pyspark.sql.functions import broadcast, concat, lit, floor, rand\n\n# Option 1: Small lookup table -> Broadcast Join (no shuffle)\ndf_joined = big_df.join(broadcast(small_df), "key")\n\n# Option 2: Filter NULLs out before joining, or salt skewed keys with floor(rand() * 10)'
      },
      {
        q: 'Scenario: You need to combine two DataFrames whose schemas slightly differ (one has an extra column). How do you union them cleanly?',
        diff: 'Easy',
        simple: 'Plain <code class="inline">union()</code> breaks if column order or counts differ! Use <code class="inline">unionByName(..., allowMissingColumns=True)</code> so Spark aligns columns by name and fills missing ones with <code class="inline">NULL</code>.',
        code: 'df_combined = df_old.unionByName(df_new, allowMissingColumns=True)'
      },
      {
        q: 'Scenario: Convert a multi-column monthly DataFrame (<code class="inline">jan_sales, feb_sales, mar_sales</code>) into rows (Unpivot).',
        diff: 'Medium',
        simple: 'Use <code class="inline">stack()</code> inside <code class="inline">selectExpr()</code> (or <code class="inline">df.unpivot()</code> in Spark 3.4+) to turn columns into <code class="inline">(month, sales)</code> rows.',
        code: 'df_unpivoted = df.selectExpr("product_id", "stack(3, \'Jan\', jan_sales, \'Feb\', feb_sales, \'Mar\', mar_sales) as (month, sales)")'
      },
      {
        q: 'Scenario: Your PySpark job spills 200 GB to disk during a huge <code class="inline">groupBy</code>. How do you eliminate Memory Spill?',
        diff: 'Hard',
        simple: 'Each Spark partition is too big for one executor’s RAM. Increase shuffle partitions and enable Adaptive Query Execution (AQE).',
        code: 'spark.conf.set("spark.sql.adaptive.enabled", "true")\nspark.conf.set("spark.sql.shuffle.partitions", "800")  # Aim for ~128 MB per partition'
      },
      {
        q: 'Scenario: You want to join a 10 GB events DataFrame with a 100 MB lookup table without a shuffle. How do you verify Broadcast actually worked?',
        diff: 'Medium',
        simple: 'Wrap the small table with <code class="inline">broadcast(small_df)</code> and check <code class="inline">.explain()</code> or Spark UI SQL tab for <code class="inline">BroadcastHashJoin</code> (not <code class="inline">SortMergeJoin</code>).'
      }
    ]
  },
  {
    id: 'python',
    title: 'Hands-On Python',
    icon: 'fab fa-python',
    subtitle: 'Generators · JSON Flattening · File Streaming · API Retries · Data Structures',
    core: [
      {
        q: 'Why use a Python Generator (<code class="inline">yield</code>) instead of returning a <code class="inline">list</code> for big files?',
        diff: 'Easy',
        simple: 'A <code class="inline">list</code> loads all 10 million lines into RAM at once and crashes. A <strong>generator</strong> hands you one line at a time as you loop, using almost zero memory.',
        code: 'def read_big_file(path):\n    with open(path, "r", encoding="utf-8") as f:\n        for line in f:\n            yield line.strip()'
      },
      {
        q: 'Reverse word order in a sentence: Input <code class="inline">"the sky is blue"</code> → Output <code class="inline">"blue is sky the"</code>.',
        diff: 'Easy',
        simple: 'Split on whitespace into a list of words, reverse the slice <code class="inline">[::-1]</code>, and join back with spaces.',
        code: 's = "the sky is blue"\nprint(" ".join(s.split()[::-1]))  # blue is sky the'
      },
      {
        q: 'Remove duplicates from a list while preserving the original order.',
        diff: 'Easy',
        simple: 'In Python 3.7+, dictionaries preserve insertion order, so <code class="inline">list(dict.fromkeys(items))</code> removes duplicates in one fast O(n) pass!',
        code: 'items = [3, 1, 2, 3, 2, 4]\nunique = list(dict.fromkeys(items))  # [3, 1, 2, 4]'
      },
      {
        q: 'Find the Pair of Numbers in a List that Sum to a Target (Two Sum).',
        diff: 'Medium',
        simple: 'Keep a <code class="inline">seen</code> set of numbers you passed. For each number <code class="inline">x</code>, check if <code class="inline">target - x</code> is already in <code class="inline">seen</code> — runs in O(n) time instead of slow nested loops.',
        code: 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i'
      },
      {
        q: 'Sort a dictionary by its values descending (e.g., top error codes from logs).',
        diff: 'Easy',
        simple: 'Pass <code class="inline">key=lambda x: x[1]</code> and <code class="inline">reverse=True</code> to <code class="inline">sorted()</code>.',
        code: 'counts = {"404": 12, "500": 45, "200": 300}\ntop = sorted(counts.items(), key=lambda x: x[1], reverse=True)'
      },
      {
        q: 'What is the difference between <code class="inline">is</code> vs. <code class="inline">==</code> and Shallow vs. Deep Copy in Python?',
        diff: 'Medium',
        simple: '<code class="inline">==</code> checks if two variables have the <strong>same value</strong>; <code class="inline">is</code> checks if they point to the <strong>exact same object in memory</strong> (always use <code class="inline">is None</code>). A <strong>shallow copy</strong> shares nested inner lists; a <strong>deep copy</strong> (<code class="inline">copy.deepcopy</code>) clones everything independently.'
      },
      {
        q: 'What are Python Decorators and why are they useful in data pipelines?',
        diff: 'Medium',
        simple: 'A <strong>decorator</strong> is a reusable wrapper around any function — great for adding logging, timing, or automatic retries to 20 ETL functions without rewriting boilerplate inside each one.',
        code: 'import time\ndef timer(fn):\n    def wrapper(*args, **kwargs):\n        t0 = time.time()\n        res = fn(*args, **kwargs)\n        print(f"{fn.__name__} took {time.time()-t0:.2f}s")\n        return res\n    return wrapper'
      }
    ],
    scenarios: [
      {
        q: 'Scenario: Flatten a deeply nested API JSON dictionary into flat columns for database loading.',
        diff: 'Medium',
        simple: 'Walk the dictionary recursively and join parent + child keys with underscores (e.g., <code class="inline">user.address.city</code> → <code class="inline">user_address_city</code>).',
        code: 'def flatten_dict(d, parent="", sep="_"):\n    out = {}\n    for k, v in d.items():\n        key = f"{parent}{sep}{k}" if parent else k\n        if isinstance(v, dict):\n            out.update(flatten_dict(v, key, sep))\n        else:\n            out[key] = v\n    return out'
      },
      {
        q: 'Scenario: An external REST API occasionally throws <code class="inline">429 Too Many Requests</code> or <code class="inline">503</code>. Write a resilient retry function.',
        diff: 'Medium',
        simple: 'Use <strong>exponential backoff</strong> (wait 1s, then 2s, then 4s) so you don’t overwhelm the server while recovering from brief outages.',
        code: 'import time, requests\ndef fetch_retry(url, retries=3):\n    for i in range(retries):\n        r = requests.get(url, timeout=10)\n        if r.status_code == 200:\n            return r.json()\n        if r.status_code not in (429, 500, 502, 503):\n            r.raise_for_status()\n        time.sleep(2 ** i)\n    raise RuntimeError("API retries exhausted")'
      },
      {
        q: 'Scenario: Process a 10 GB CSV file on a 4 GB RAM laptop to compute total sales per country.',
        diff: 'Hard',
        simple: 'Never call <code class="inline">pd.read_csv()</code> on the whole file at once! Stream it row-by-row with <code class="inline">csv.DictReader</code> (or <code class="inline">chunksize=100_000</code> in Pandas) and keep only a tiny dictionary of running sums.',
        code: 'import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(float)\nwith open("sales_10gb.csv", newline="", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        totals[row["country"]] += float(row["amount"])'
      },
      {
        q: 'Scenario: Merge overlapping time intervals from job execution logs (e.g., <code class="inline">[1, 4], [2, 6], [8, 10]</code> → <code class="inline">[1, 6], [8, 10]</code>).',
        diff: 'Hard',
        simple: 'Sort intervals by start time, then compare each new interval’s start against the last merged interval’s end.',
        code: 'def merge_intervals(intervals):\n    intervals.sort(key=lambda x: x[0])\n    merged = [intervals[0]]\n    for start, end in intervals[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged'
      },
      {
        q: 'Scenario: Validate incoming records against a required schema &amp; rules, splitting clean records from bad records cleanly.',
        diff: 'Medium',
        simple: 'Separate valid vs. invalid rows in one pass and attach clear failure reasons to bad rows so upstream teams can fix them fast.',
        code: 'good, bad = [], []\nfor row in records:\n    if not row.get("id") or float(row.get("amount", -1)) < 0:\n        bad.append({**row, "dq_error": "Missing ID or negative amount"})\n    else:\n        good.append(row)'
      },
      {
        q: 'Scenario: Group a list of words into anagram buckets (e.g., <code class="inline">["eat", "tea", "tan", "ate", "nat", "bat"]</code>).',
        diff: 'Medium',
        simple: 'Words that are anagrams have the exact same letters when sorted (<code class="inline">"".join(sorted(word))</code>) — use that as the dictionary key!',
        code: 'from collections import defaultdict\n\ndef group_anagrams(words):\n    groups = defaultdict(list)\n    for w in words:\n        groups["".join(sorted(w))].append(w)\n    return list(groups.values())'
      },
      {
        q: 'Scenario: Safely package your reusable Data Quality functions as a <code class="inline">.whl</code> file so Databricks, AWS Glue, and Lambda can all import them.',
        diff: 'Hard',
        simple: 'Organize code into a proper Python module with <code class="inline">pyproject.toml</code>, run <code class="inline">python -m build</code> to produce a <code class="inline">.whl</code>, and install it on any cluster or container.',
        code: '# Build wheel:\npython -m build --wheel\n# Install anywhere (Databricks / Glue / Lambda layer):\npip install dist/dq_validator-1.0.0-py3-none-any.whl'
      },
      {
        q: 'Scenario: Find the top 3 most frequent error lines in a 5 GB application log file.',
        diff: 'Easy',
        simple: 'Stream the log line-by-line with a generator, filter lines containing <code class="inline">ERROR</code>, and use <code class="inline">collections.Counter.most_common(3)</code>.',
        code: 'from collections import Counter\nwith open("app.log") as f:\n    errors = Counter(line.strip() for line in f if "ERROR" in line)\nprint(errors.most_common(3))'
      }
    ]
  }
];

const SAMPLE_PROJECTS = [
  { cloud: 'Azure · Databricks · Unity Catalog', title: '1. Real-Time Traffic & Roads Lakehouse', desc: 'Ingests incremental traffic feeds via Auto Loader into Bronze, cleans and joins in Silver, builds analytics marts in Gold, and deploys through Unity Catalog CI/CD.', flow: 'ADLS Landing → Auto Loader (Bronze) → Delta (Silver) → Gold → Power BI', tags: ['Auto Loader', 'Delta Lake', 'Unity Catalog', 'CI/CD'] },
  { cloud: 'Azure · On-Prem Migration', title: '2. On-Premises SQL & Files to Azure Cloud Migration', desc: 'Securely extracts on-prem VM files (CSV, Parquet, TXT) and SQL Server tables using Self-Hosted IR in ADF into ADLS Gen2, transforming via Databricks into Synapse.', flow: 'On-Prem VM/SQL → Self-Hosted IR (ADF) → ADLS Gen2 → Databricks → Synapse', tags: ['Self-Hosted IR', 'ADF', 'ADLS Gen2', 'Synapse'] },
  { cloud: 'Azure · Real-Time Streaming', title: '3. Live Event Analytics with Stream Analytics & Power BI', desc: 'Processes continuous unbounded IoT/click streams with Azure Event Hubs and Stream Analytics windowing SQL, feeding live tiles in Power BI.', flow: 'Event Source → Event Hubs → Stream Analytics (SQL) → Power BI Live', tags: ['Event Hubs', 'Stream Analytics', 'Power BI', 'Streaming'] },
  { cloud: 'Azure · FinTech / Data Quality', title: '4. Trade Transaction Matching & Validation Pipeline', desc: 'Ingests daily buy/sell trade legs from Raw Blob Storage, validates and reconciles matched vs. broken trades in ADLS Gen2 Gold, quarantining mismatches.', flow: 'Raw Blob → ADF Validation → Matching Logic → Gold / Quarantine', tags: ['ADF', 'ADLS Gen2', 'Reconciliation', 'Data Quality'] },
  { cloud: 'Azure · Databricks · Snowflake', title: '5. Policy Lifecycle Tracking Pipeline (Azure + Snowflake)', desc: 'Tracks insurance policy status transitions over time from raw Blob drops through Databricks Bronze/Silver quality checks into Snowflake analytical warehouses.', flow: 'Blob Raw → ADF → Databricks (Bronze/Silver) → Snowflake Gold', tags: ['Databricks', 'Snowflake', 'ADF', 'SCD Type 2'] },
  { cloud: 'Azure · Microsoft Fabric', title: '6. Microsoft Fabric Unified Lakehouse & Direct Lake', desc: 'Unifies ingestion (Dataflow Gen2), Spark notebooks, OneLake Delta storage, and Direct Lake Power BI semantic models inside a single Fabric workspace.', flow: 'Dataflow Gen2 → OneLake Lakehouse → Fabric Notebook → Direct Lake BI', tags: ['Microsoft Fabric', 'OneLake', 'Direct Lake', 'PySpark'] },
  { cloud: 'AWS · Serverless Event Pipeline', title: '7. Event-Driven S3 → Lambda → Glue → Redshift', desc: 'Uses S3 upload triggers to invoke a lightweight Lambda router that starts AWS Glue PySpark ETL jobs, registers schemas in Glue Catalog, and loads Redshift.', flow: 'S3 Raw → Lambda Router → AWS Glue (Spark) → S3 Curated → Redshift', tags: ['S3', 'Lambda', 'AWS Glue', 'Redshift'] },
  { cloud: 'AWS · Data Quality & Governance', title: '8. Modular Python DQ Package (.whl) Across Lambda & Glue', desc: 'Packages reusable validation checks into a Python wheel deployed across AWS Lambda & Glue Notebooks, routing bad records and tracking fixes in DynamoDB.', flow: 'Lambda/Glue → Inline DQ (.whl) → Clean S3 Tables / Quarantine → DynamoDB', tags: ['AWS Lambda', 'Glue', 'DynamoDB', 'ECR', 'Python .whl'] },
  { cloud: 'AWS · Streaming & Real-Time', title: '9. Real-Time Clickstream with Kinesis & Athena', desc: 'Streams click events through Kinesis Data Streams and Firehose (converting JSON to partitioned Parquet on the fly) into S3 for instant Athena queries.', flow: 'App Events → Kinesis Streams → Firehose (Parquet) → S3 → Athena', tags: ['Kinesis', 'Firehose', 'Parquet', 'Athena'] },
  { cloud: 'AWS · Orchestration & Cost Control', title: '10. Step Functions Orchestrating Ephemeral EMR Spark', desc: 'Spins up Spot-backed EMR clusters on demand via Step Functions, runs multi-step Spark aggregations against S3, and terminates clusters automatically.', flow: 'Step Functions → Create EMR → Spark Jobs (S3) → Terminate EMR', tags: ['Step Functions', 'EMR', 'Spot Instances', 'Spark'] },
  { cloud: 'GCP · Serverless Lakehouse', title: '11. Event-Driven GCS → Cloud Function → Dataflow → BigQuery', desc: 'Triggers a Cloud Function on GCS file arrival to launch a parameterized Apache Beam / Dataflow template that cleans data and loads partitioned BigQuery tables.', flow: 'GCS Upload → Cloud Function → Dataflow (Beam) → BigQuery', tags: ['GCS', 'Cloud Function', 'Dataflow', 'BigQuery'] },
  { cloud: 'GCP · Streaming & Analytics', title: '12. Real-Time Food Delivery / Uber ETL with Pub/Sub & Beam', desc: 'Ingests live trip/order streams via Pub/Sub, handles late-arriving events with Beam watermarks, and serves live BigQuery + Looker operational dashboards.', flow: 'App Events → Pub/Sub → Dataflow (Windowing) → BigQuery → Looker', tags: ['Pub/Sub', 'Apache Beam', 'BigQuery', 'Looker'] },
  { cloud: 'GCP · Modern ELT Stack', title: '13. End-to-End ELT with dbt, BigQuery & Cloud Run', desc: 'Loads raw CSV/API extracts into BigQuery staging, runs modular SQL transformations, schema tests, and documentation in dbt hosted on Cloud Run.', flow: 'API / GCS → BigQuery Raw → dbt (Cloud Run) → BigQuery Marts', tags: ['dbt', 'BigQuery', 'Cloud Run', 'SQL Testing'] },
  { cloud: 'GCP · Orchestration & APIs', title: '14. Cloud Composer (Airflow) Cricket & Weather Pipeline', desc: 'Orchestrates daily external API pulls via Airflow PythonOperators, transforms JSON in GCS/Spark, loads BigQuery, and sends automated alerts.', flow: 'Composer DAG → REST API → GCS → BigQuery → Notification', tags: ['Cloud Composer', 'Airflow', 'BigQuery', 'Python'] },
  { cloud: 'Multi-Cloud · Azure + GCP', title: '15. Azure-GCP BeamBridge (Large-Scale Cross-Cloud ELT)', desc: 'Streams 5M+ row datasets from Azure SQL using keyset seek pagination on GKE into GCS and Cloud Dataflow, loading governed BigQuery tables with zero OOM.', flow: 'Azure SQL → Spring Boot (GKE) → GCS → Dataflow → BigQuery', tags: ['Azure SQL', 'GKE', 'Apache Beam', 'BigQuery'] }
];
