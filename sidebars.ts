
import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

const sidebars: SidebarsConfig = {
	tutorialSidebar: [
		{
			type: 'doc',
			id: 'intro',
			label: '🏠 Introduction'
		},
		{
			type: 'doc',
			id: 'technical-knowledge/daily-quiz',
			label: '📝 Daily Quizzes'
		},
		{
			type: 'doc',
			id: 'technical-knowledge/dsa/leetcode-daily',
			label: '🧩 LeetCode Daily'
		},
		{
			type: 'doc',
			id: 'technical-knowledge/interview-questions/interview-framework',
			label: '💼 General Interview Framework'
		},
		{
			type: 'doc',
			id: 'technical-knowledge/interview-questions/resume-and-negotiation-guide',
			label: '📄 Resume & Salary Negotiation'
		},
		{
			type: 'category',
			label: '🛠️Technical Knowledge',
			collapsed: false,
			items: [
				{
					type: 'category',
					label: '🏆 Become Senior Developer',
					collapsed: false,
					items: [
						'technical-knowledge/become-senior-developer/7-coding-laws',
						'technical-knowledge/become-senior-developer/real-world-engineering-playbook'
					]
				},
				{
					type: 'category',
					label: '☕ Java',
					items: [
						'technical-knowledge/java/java-overview',
						{
							type: 'category',
							label: '📘 Core Language',
							collapsed: true,
							items: [
								'technical-knowledge/java/java-fundamentals',
								'technical-knowledge/java/java-oop',
								'technical-knowledge/java/java-collections',
								'technical-knowledge/java/java-object-class',
								'technical-knowledge/java/java-object-layout-memory',
								'technical-knowledge/java/java-functional-interfaces-factory'
							]
						},
						{
							type: 'category',
							label: '🧵 Concurrency',
							collapsed: true,
							items: [
								{
									type: 'category',
									label: '🧭 Fundamentals',
									collapsed: true,
									items: [
										'technical-knowledge/java/concurrency-vs-parallelism',
										'technical-knowledge/java/java-concurrency',
										'technical-knowledge/java/java-jmm-memory-model',
										'technical-knowledge/java/thread-pools-and-connection-pooling'
									]
								},
								{
									type: 'category',
									label: '🔒 Threads & Locks',
									collapsed: true,
									items: [
										'technical-knowledge/java/java-threads',
										'technical-knowledge/java/java-locks',
										'technical-knowledge/java/java-blocking-queue-backpressure',
										'technical-knowledge/java/java-aqs-internals',
										'technical-knowledge/java/java-lock-free-varhandle',
										'technical-knowledge/java/java-lmax-disruptor'
									]
								}
							]
						},
						{
							type: 'category',
							label: '🛠️ JVM',
							collapsed: true,
							items: [
								'technical-knowledge/java/java-jvm',
								'technical-knowledge/java/java-stack-vs-heap',
								'technical-knowledge/java/java-classloaders-metaspace',
								'technical-knowledge/java/java-dynamic-bytecode-agents',
								'technical-knowledge/java/java-jit-compiler',
								'technical-knowledge/java/java-graalvm-aot',
								'technical-knowledge/java/java-virtual-threads',
								'technical-knowledge/java/production-oom-debugging-guide',
								'technical-knowledge/java/java-diagnostics-troubleshooting',
								'technical-knowledge/java/java-logging-slf4j-stacktrace'
							]
						},
						{
							type: 'category',
							label: '♻️ Garbage Collection',
							collapsed: true,
							items: [
								'technical-knowledge/java/java-gc',
								'technical-knowledge/java/java-gc-g1-deep-dive',
								'technical-knowledge/java/java-gc-zgc-generational'
							]
						},
						{
							type: 'category',
							label: '⚡ I/O & Modern Java',
							collapsed: true,
							items: [
								'technical-knowledge/java/java-io',
								'technical-knowledge/java/java-off-heap-ffm-api',
								'technical-knowledge/java/java-serialization-security',
								'technical-knowledge/java/java-zero-copy-serialization',
								'technical-knowledge/java/java-new-features'
							]
						},
						{
							type: 'category',
							label: '🎯 Interview Questions',
							collapsed: true,
							items: [
								'technical-knowledge/java/java-interview-questions',
								'technical-knowledge/java/interviews/java-fundamentals-interview-questions',
								'technical-knowledge/java/interviews/jdk-jre-jvm-interview-questions',
								'technical-knowledge/java/interviews/core-java-revision-practice',
								'technical-knowledge/java/interviews/java-8-tricky-interview-questions',
								'technical-knowledge/java/interviews/java-82-tricky-interview-questions',
								'technical-knowledge/java/interviews/java-13-advanced-concepts-interview',
								'technical-knowledge/java/interviews/java-30-days-interview-plan',
								'technical-knowledge/java/interviews/java-project-explanation-interview',
								{
									type: 'category',
									label: '🏆 Senior & Lead Mock Interviews (8+ Yrs)',
									collapsed: true,
									items: [
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-8-yrs-mock-interview',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-1',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-2',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-3-dont-miss',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-5-yrs-mock-interview',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-1',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-2-dont-miss',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-lead-developer-interview',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-best-skills-marathon',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-1',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-2',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-5-yrs-mock-interview',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-13-yrs-mock-interview',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-15-yrs-tricky-spring-boot',
										'technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-18-yrs-architect-interview',
									]
								},
								{
									type: 'category',
									label: '🎤 Mock Interview Question Banks',
									collapsed: true,
									items: [
										{
											type: 'category',
											label: '🌱 Fresher & 1–2 Years',
											collapsed: true,
											items: [
												'technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-1',
												'technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-2',
												'technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-3',
											],
										},
										{
											type: 'category',
											label: '⚙️ 3 Years Experience',
											collapsed: true,
											items: [
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-1',
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-2',
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-3',
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-4',
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-5',
												'technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-6',
											],
										},
										{
											type: 'category',
											label: '🚀 4 Years Experience',
											collapsed: true,
											items: [
												'technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-1',
												'technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-2',
												'technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-3',
												'technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-4',
											],
										},
										{
											type: 'category',
											label: '🔥 5–7 Years Experience',
											collapsed: true,
											items: [
												'technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-1',
												'technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-2',
												'technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-3',
												'technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-4',
											],
										},
									],
								},
							]
						}
					]
				},
				{
					type: 'category',
					label: '⚙️ Spring Ecosystem',
					items: [
						'technical-knowledge/spring/spring-overview',
						{
							type: 'category',
							label: '🚀 Spring Boot',
							collapsed: true,
							items: [
								'technical-knowledge/spring/spring-boot',
								'technical-knowledge/spring/spring-boot-internals',
								'technical-knowledge/spring/spring-boot-bootstrap-yml',
								'technical-knowledge/spring/spring-boot-configuration-properties',
								'technical-knowledge/spring/spring-boot-advanced',
								'technical-knowledge/spring/kubernetes-graceful-shutdown-zero-downtime',
								'technical-knowledge/spring/spring-boot-interview-questions',
								'technical-knowledge/spring/spring-boot-top-40-scenarios-2-5-yrs',
								'technical-knowledge/spring/spring-boot-top-40-scenarios-5-10-yrs',
							]
						},
						{
							type: 'category',
							label: '🌱 Spring Framework',
							collapsed: true,
							items: [
								'technical-knowledge/spring/spring-framework',
								'technical-knowledge/spring/spring-framework-deep-dive',
								'technical-knowledge/spring/spring-aop',
								'technical-knowledge/spring/spring-interview-questions',
								'technical-knowledge/spring/spring-ioc-di-interview-questions',
								'technical-knowledge/spring/spring-beans-interview-questions',
								'technical-knowledge/spring/spring-aop-proxies-interview-questions',
							]
						},
						{
							type: 'category',
							label: '🔐 Security & Data Access',
							collapsed: true,
							items: [
								'technical-knowledge/spring/spring-security',
								'technical-knowledge/spring/spring-data-jpa',
								'technical-knowledge/spring/spring-data-jpa-query-annotation',
								'technical-knowledge/spring/hibernate-association-best-practices',
								'technical-knowledge/spring/jpa-hibernate-lifecycle-methods',
								'technical-knowledge/spring/spring-data-jpa-transactions',
								'technical-knowledge/spring/spring-transactional-deep-dive',
								'technical-knowledge/spring/hibernate-transactions-performance',
								'technical-knowledge/spring/spring-data-jpa-interview-questions'
							]
						},
						{
							type: 'category',
							label: '🌐 Web Layer',
							collapsed: true,
							items: [
								'technical-knowledge/spring/spring-mvc',
								'technical-knowledge/spring/spring-exception-handling'
							]
						},
						{
							type: 'category',
							label: '☁️ Cloud & Enterprise',
							collapsed: true,
							items: [
								'technical-knowledge/spring/spring-cloud',
								'technical-knowledge/spring/spring-batch'
							]
						}
					]
				},
				{
					type: 'category',
					label: '🧪 Testing & Mocking',
					items: [
						'technical-knowledge/test/testing-concepts',
						'technical-knowledge/test/blackbox-and-system-testing',
						'technical-knowledge/test/spring-test-annotations',
						'technical-knowledge/test/wiremock'
					]
				},
				{
					type: 'category',
					label: '🧩 Design Patterns',
					items: [
						'technical-knowledge/design-patterns/design-patterns-overview',
						{
							type: 'category',
							label: '🏗️ Creational',
							collapsed: true,
							items: [
								'technical-knowledge/design-patterns/singleton',
								'technical-knowledge/design-patterns/factory-method',
								'technical-knowledge/design-patterns/abstract-factory',
								'technical-knowledge/design-patterns/builder',
								'technical-knowledge/design-patterns/prototype'
							]
						},
						{
							type: 'category',
							label: '🧱 Structural',
							collapsed: true,
							items: [
								'technical-knowledge/design-patterns/adapter',
								'technical-knowledge/design-patterns/bridge',
								'technical-knowledge/design-patterns/composite',
								'technical-knowledge/design-patterns/decorator',
								'technical-knowledge/design-patterns/facade',
								'technical-knowledge/design-patterns/flyweight',
								'technical-knowledge/design-patterns/proxy'
							]
						},
						{
							type: 'category',
							label: '🔄 Behavioral',
							collapsed: true,
							items: [
								'technical-knowledge/design-patterns/chain-of-responsibility',
								'technical-knowledge/design-patterns/command',
								'technical-knowledge/design-patterns/interpreter',
								'technical-knowledge/design-patterns/iterator',
								'technical-knowledge/design-patterns/mediator',
								'technical-knowledge/design-patterns/memento',
								'technical-knowledge/design-patterns/observer',
								'technical-knowledge/design-patterns/state',
								'technical-knowledge/design-patterns/strategy',
								'technical-knowledge/design-patterns/template-method',
								'technical-knowledge/design-patterns/visitor'
							]
						},
						{
							type: 'category',
							label: '🎯 Interview Questions',
							collapsed: true,
							items: [
								'technical-knowledge/design-patterns/design-patterns-interview-questions',
							]
						}
					]
				},
				{
					type: 'category',
					label: '🧠 SOLID',
					items: [
						{
							type: 'doc',
							id: 'technical-knowledge/solid/intro',
							label: '📘 Introduction',
						},
						{
							type: 'category',
							label: '🧱 SOLID Principles',
							collapsed: false,
							items: [
								'technical-knowledge/solid/single-responsibility',
								'technical-knowledge/solid/open-closed',
								'technical-knowledge/solid/liskov-substitution',
								'technical-knowledge/solid/interface-segregation',
								'technical-knowledge/solid/dependency-inversion',
							],
						},
						{
							type: 'doc',
							id: 'technical-knowledge/solid/summary',
							label: '✅ Summary & Cheat Sheet',
						},
					]
				},
				{
					type: 'category',
					label: '📖 System Design',
					items: [
						'technical-knowledge/system-design/intro',
						{
							type: 'category',
							label: '🎯 Problem Breakdowns',
							collapsed: false,
							link: {
								type: 'doc',
								id: 'technical-knowledge/system-design/problem-breakdowns/index',
							},
							items: [
								'technical-knowledge/system-design/problem-breakdowns/bitly',
								'technical-knowledge/system-design/problem-breakdowns/dropbox',
								'technical-knowledge/system-design/problem-breakdowns/gopuff',
								'technical-knowledge/system-design/problem-breakdowns/ticketmaster',
								'technical-knowledge/system-design/problem-breakdowns/fb-news-feed',
								'technical-knowledge/system-design/problem-breakdowns/tinder',
								'technical-knowledge/system-design/problem-breakdowns/leetcode',
								'technical-knowledge/system-design/problem-breakdowns/whatsapp',
								'technical-knowledge/system-design/problem-breakdowns/distributed-rate-limiter',
								'technical-knowledge/system-design/problem-breakdowns/youtube',
								'technical-knowledge/system-design/problem-breakdowns/fb-live-comments',
								'technical-knowledge/system-design/problem-breakdowns/top-k',
								'technical-knowledge/system-design/problem-breakdowns/uber',
								'technical-knowledge/system-design/problem-breakdowns/web-crawler',
								'technical-knowledge/system-design/problem-breakdowns/ad-click-aggregator',
								'technical-knowledge/system-design/problem-breakdowns/fb-post-search',
								'technical-knowledge/system-design/problem-breakdowns/yelp',
								'technical-knowledge/system-design/problem-breakdowns/instagram',
								'technical-knowledge/system-design/problem-breakdowns/strava',
								'technical-knowledge/system-design/problem-breakdowns/distributed-cache',
								'technical-knowledge/system-design/problem-breakdowns/online-auction',
								'technical-knowledge/system-design/problem-breakdowns/job-scheduler',
								'technical-knowledge/system-design/problem-breakdowns/google-news',
								'technical-knowledge/system-design/problem-breakdowns/camelcamelcamel',
								'technical-knowledge/system-design/problem-breakdowns/notification-system',
								'technical-knowledge/system-design/problem-breakdowns/robinhood',
								'technical-knowledge/system-design/problem-breakdowns/google-docs',
								'technical-knowledge/system-design/problem-breakdowns/payment-system',
								'technical-knowledge/system-design/problem-breakdowns/metrics-monitoring',
								'technical-knowledge/system-design/problem-breakdowns/online-chess',
								'technical-knowledge/system-design/problem-breakdowns/chatgpt',
								'technical-knowledge/system-design/problem-breakdowns/flash-sale',
								'technical-knowledge/system-design/problem-breakdowns/key-value-store',
								'technical-knowledge/system-design/problem-breakdowns/distributed-file-system',
								'technical-knowledge/system-design/problem-breakdowns/netflix',
								'technical-knowledge/system-design/problem-breakdowns/spotify',
								'technical-knowledge/system-design/problem-breakdowns/email-system',
								'technical-knowledge/system-design/problem-breakdowns/google-maps',
								'technical-knowledge/system-design/problem-breakdowns/search-autocomplete',
								'technical-knowledge/system-design/problem-breakdowns/google-search',
								'technical-knowledge/system-design/problem-breakdowns/google-calendar',
								'technical-knowledge/system-design/problem-breakdowns/issue-tracker',
								'technical-knowledge/system-design/problem-breakdowns/amazon-shopping-cart',
								'technical-knowledge/system-design/problem-breakdowns/pastebin',
								'technical-knowledge/system-design/problem-breakdowns/cookie-consent',
								'technical-knowledge/system-design/problem-breakdowns/nearby-friends',
								'technical-knowledge/system-design/problem-breakdowns/digital-wallet',
								'technical-knowledge/system-design/problem-breakdowns/stock-exchange',
							],
						},
						{
							type: 'category',
							label: '🏗️ Fundamentals',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/full-system-design-course',
								'technical-knowledge/system-design/senior-engineer-design-course',
								'technical-knowledge/system-design/architecture-fundamentals',
								'technical-knowledge/system-design/ddia-11-system-design-lessons',
								'technical-knowledge/system-design/what-breaks-at-scale',
								'technical-knowledge/system-design/capacity-planning',
								'technical-knowledge/system-design/time-and-ordering-and-unique-ids',
								'technical-knowledge/system-design/interview-framework',
								'technical-knowledge/system-design/cap-theorem-system-design',
							],
						},
						{
							type: 'category',
							label: '⚡ Scalability Patterns',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/concurrency-async-threading-models',
								'technical-knowledge/system-design/16-concurrency-concepts-master-guide',
								'technical-knowledge/system-design/reverse-proxy-load-balancer-api-gateway',
								'technical-knowledge/system-design/nginx-internals',
								'technical-knowledge/system-design/load-balancing-reliability',
								'technical-knowledge/system-design/rate-limiting-algorithms',
								'technical-knowledge/system-design/circuit-breaker-pattern',
								'technical-knowledge/system-design/bulkhead-pattern',
								'technical-knowledge/system-design/retry-pattern',
								'technical-knowledge/system-design/caching-strategies',
								'technical-knowledge/system-design/bloom-filters',
								'technical-knowledge/system-design/scaling-reads',
								'technical-knowledge/system-design/scaling-writes',
								'technical-knowledge/system-design/consistent-hashing-deep-dive',
								'technical-knowledge/system-design/sharding-partitioning',
								'technical-knowledge/system-design/database-resharding-strategies',
								'technical-knowledge/system-design/sharded-counters-and-leaderboards',
							],
						},
						{
							type: 'category',
							label: '🔄 Distributed Workflows',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/distributed-systems',
								'technical-knowledge/system-design/data-consistency',
								'technical-knowledge/system-design/advanced-consensus-bft',
								'technical-knowledge/system-design/split-brain-multi-leader-divergence',
								'technical-knowledge/system-design/cockroachdb-architecture',
								'technical-knowledge/system-design/distributed-transactions',
								'technical-knowledge/system-design/two-phase-commit',
								'technical-knowledge/system-design/saga-pattern',
								'technical-knowledge/system-design/outbox-pattern',
								'technical-knowledge/system-design/eod-statement-pipeline-dual-write-redesign',
								'technical-knowledge/system-design/event-driven-microservices',
								'technical-knowledge/system-design/data-driven-vs-event-driven',
								'technical-knowledge/system-design/dead-letter-queue',
								'technical-knowledge/system-design/long-running-tasks',
								'technical-knowledge/system-design/temporal-durable-execution',
								'technical-knowledge/system-design/handling-contention',
								'technical-knowledge/system-design/inventory-reservation-system',
								'technical-knowledge/system-design/resilience-patterns-payments-ticketing',
								'technical-knowledge/system-design/crdt-collaborative-systems',
								'technical-knowledge/system-design/real-time-updates',
							],
						},
						{
							type: 'category',
							label: '🧩 Architecture & APIs',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/domain-driven-design',
								'technical-knowledge/system-design/microservices-patterns',
								'technical-knowledge/system-design/service-decomposition',
								'technical-knowledge/system-design/microservice-chassis',
								'technical-knowledge/system-design/database-per-service',
								'technical-knowledge/system-design/cqrs',
								'technical-knowledge/system-design/api-design',
								'technical-knowledge/system-design/contract-testing',
								'technical-knowledge/system-design/backend-for-frontend',
								'technical-knowledge/system-design/api-composition',
								'technical-knowledge/system-design/webhook',
								'technical-knowledge/system-design/externalized-configuration',
								'technical-knowledge/system-design/sidecar-pattern',
								'technical-knowledge/system-design/service-mesh',
								'technical-knowledge/system-design/envoy-proxy',
								'technical-knowledge/system-design/service-discovery',
								'technical-knowledge/system-design/kubernetes-networking',
								'technical-knowledge/system-design/strangler-fig-pattern',
								'technical-knowledge/system-design/feature-toggle',
								'technical-knowledge/system-design/deployment-strategies',
								'technical-knowledge/system-design/blue-green-deployment',
							],
						},
						{
							type: 'category',
							label: '🗄️ Data & Storage',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/cdc',
								'technical-knowledge/system-design/message-queues',
								'technical-knowledge/system-design/search-systems',
								'technical-knowledge/system-design/proximity-search-geospatial-indexes',
								'technical-knowledge/system-design/large-blobs',
								'technical-knowledge/system-design/mongodb-deep-dive'
							],
						},
						{
							type: 'category',
							label: '🔒 Security & Observability',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/security-patterns',
								'technical-knowledge/system-design/observability',
								'technical-knowledge/system-design/log-aggregation',
								'technical-knowledge/system-design/opensearch-splunk-migration-guide',
								'technical-knowledge/system-design/opensearch-query-search-best-practices',
								'technical-knowledge/system-design/opensearch-indexing-schema-operations-guide',
								'technical-knowledge/system-design/distributed-tracing',
								'technical-knowledge/system-design/opentelemetry-sampling-strategies',
							],
						},
						{
							type: 'category',
							label: '🏢 Real-World Case Studies',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/case-studies-outages-reliability',
								'technical-knowledge/system-design/case-studies-architecture-scaling',
								'technical-knowledge/system-design/case-studies-data-migrations',
								'technical-knowledge/system-design/platform-delivery-reliability',
								'technical-knowledge/system-design/media-systems-and-testing',
							],
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/system-design/60-days-of-system-design',
								'technical-knowledge/system-design/common-interview-questions',
								'technical-knowledge/system-design/microservices-60-scenario-interview-questions',
								'technical-knowledge/system-design/microservices-tricky-scenario-interview-questions',
								'technical-knowledge/system-design/microservices-full-scenario-interview-questions',
								'technical-knowledge/system-design/microservices-distributed-transactions-saga-interview',
							],
						},
					]
				},
				{
					type: 'category',
					label: '📚 Low-level Design',
					items: [
						'technical-knowledge/low-level-design/intro',
						{
							type: 'category',
							label: '📐 OOP & Principles',
							collapsed: false,
							items: [
								'technical-knowledge/low-level-design/oop/concepts',
								'technical-knowledge/low-level-design/oop/principles',
							],
						},
						{
							type: 'category',
							label: '🏗️ Design Patterns',
							collapsed: false,
							items: [
								'technical-knowledge/low-level-design/design-patterns/overview',
								'technical-knowledge/low-level-design/design-patterns/creational',
								'technical-knowledge/low-level-design/design-patterns/structural',
								'technical-knowledge/low-level-design/design-patterns/behavioral',
							],
						},
						{
							type: 'category',
							label: '⚡ Concurrency',
							collapsed: false,
							items: [
								'technical-knowledge/low-level-design/concurrency/correctness',
								'technical-knowledge/low-level-design/concurrency/coordination',
								'technical-knowledge/low-level-design/concurrency/scarcity',
							],
						},
						{
							type: 'category',
							label: '🧩 Problem Walkthroughs',
							collapsed: false,
							items: [
								'technical-knowledge/low-level-design/problem/connect-four',
								'technical-knowledge/low-level-design/problem/amazon-locker',
								'technical-knowledge/low-level-design/problem/elevator',
								'technical-knowledge/low-level-design/problem/parking-lot',
								'technical-knowledge/low-level-design/problem/file-system',
								'technical-knowledge/low-level-design/problem/movie-ticket',
								'technical-knowledge/low-level-design/problem/rate-limiter',
								'technical-knowledge/low-level-design/problem/inventory-management',
							],
						},
					],
				},
				{
					type: 'category',
					label: '🔐 Security',
					items: [
						'technical-knowledge/security/security-intro',
						{
							type: 'category',
							label: '🔐 Core Security',
							collapsed: true,
							items: [
								'technical-knowledge/security/web-security-fundamentals',
								'technical-knowledge/security/authentication-authorization',
								'technical-knowledge/security/jwt-oauth2-oidc-deep-dive',
								'technical-knowledge/security/cookies-vs-sessions-vs-jwt',
								'technical-knowledge/security/refresh-token-security-invalidation',
								'technical-knowledge/security/web-vulnerabilities',
								'technical-knowledge/security/api-security',
								'technical-knowledge/security/cryptography-secure-design',
								'technical-knowledge/security/keys-signing-tls',
							],
						},
						{
							type: 'category',
							label: '🏛️ Governance & Compliance',
							collapsed: true,
							items: [
								'technical-knowledge/security/privacy-compliance',
								'technical-knowledge/security/identity-access-management',
							],
						},
						{
							type: 'category',
							label: '🛡️ Operations & Infrastructure',
							collapsed: true,
							items: [
								'technical-knowledge/security/network-security',
								'technical-knowledge/security/secure-sdlc',
								'technical-knowledge/security/incident-response',
							],
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/security/interview-questions',
							],
						},
					]
				},
				{
					type: 'category',
					label: '🌐 Network Overview',
					items: [
						'technical-knowledge/networking/networking-overview',
						{
							type: 'category',
							label: '🔩 Foundations',
							collapsed: true,
							items: [
								'technical-knowledge/networking/osi-tcpip-models',
								'technical-knowledge/networking/mac-address-and-layer-2',
								'technical-knowledge/networking/ip-addressing-routing',
								'technical-knowledge/networking/tcp-udp-transport-layer',
								'technical-knowledge/networking/quic-modern-transport',
							],
						},
						{
							type: 'category',
							label: '🌍 Application Layer',
							collapsed: true,
							items: [
								'technical-knowledge/networking/http-https-application-layer',
								'technical-knowledge/networking/dns-resolution',
								'technical-knowledge/networking/application-protocols-reference',
							],
						},
						{
							type: 'category',
							label: '🏗️ Infrastructure',
							collapsed: true,
							items: [
								'technical-knowledge/networking/proxies-nat-firewalls',
								'technical-knowledge/networking/socket-programming-io-models',
							],
						},
						{
							type: 'category',
							label: '🔌 API Design',
							collapsed: true,
							items: [
								'technical-knowledge/networking/api-authentication-security',
							],
						},
						{
							type: 'category',
							label: '☁️ Distributed & Cloud',
							collapsed: true,
							items: [
								'technical-knowledge/networking/network-performance-optimization',
							],
						},
						{
							type: 'category',
							label: '🛡️ Security',
							collapsed: true,
							items: [
								'technical-knowledge/networking/network-security',
								'technical-knowledge/networking/tor-and-privacy-networks',
							],
						},
						{
							type: 'category',
							label: '🔧 Tools & Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/networking/network-troubleshooting-tools',
								'technical-knowledge/networking/networking-interview-questions',
							],
						},
					]
				},
				{
					type: 'category',
					label: '🧭 API Design & OpenAPI',
					items: [
						'technical-knowledge/api-design/intro',
						'technical-knowledge/api-design/openapi-swagger-fundamentals',
						'technical-knowledge/api-design/spring-boot-springdoc-openapi',
						'technical-knowledge/api-design/naming-conventions',
						'technical-knowledge/api-design/resource-modeling-http-semantics',
						'technical-knowledge/api-design/errors-pagination-filtering',
						'technical-knowledge/api-design/versioning-evolution',
						'technical-knowledge/api-design/reliability-idempotency-webhooks',
						'technical-knowledge/api-design/contract-governance-testing',
						'technical-knowledge/api-design/api-security-owasp-checklist',
						'technical-knowledge/api-design/api-design-interview-questions',
					]
				},
				{
					type: 'category',
					label: '⛓️ Blockchain & Web3',
					items: [
						'technical-knowledge/blockchain/intro',
						{
							type: 'category',
							label: '🌱 Fundamentals',
							collapsed: false,
							items: [
								'technical-knowledge/blockchain/fundamentals/what-is-blockchain',
								'technical-knowledge/blockchain/fundamentals/cryptography-primitives',
								'technical-knowledge/blockchain/fundamentals/ledger-models'
							]
						},
						{
							type: 'category',
							label: '🤝 Consensus',
							collapsed: true,
							items: ['technical-knowledge/blockchain/consensus/consensus-mechanisms']
						},
						{
							type: 'category',
							label: '🏗️ Platforms',
							collapsed: true,
							items: [
								'technical-knowledge/blockchain/platforms/bitcoin-internals',
								'technical-knowledge/blockchain/platforms/ethereum-evm'
							]
						},
						{
							type: 'category',
							label: '📜 Smart Contracts & DeFi',
							collapsed: true,
							items: [
								'technical-knowledge/blockchain/smart-contracts/smart-contract-security',
								'technical-knowledge/blockchain/defi/defi-amm-mev'
							]
						},
						{
							type: 'category',
							label: '🌐 Web3, Scaling & Storage',
							collapsed: true,
							items: [
								'technical-knowledge/blockchain/web3/web3-architecture',
								'technical-knowledge/blockchain/scaling/sharding-rollups-scaling',
								'technical-knowledge/blockchain/storage/ipfs-decentralized-storage'
							]
						},
						{
							type: 'category',
							label: '🏢 Enterprise & Production',
							collapsed: true,
							items: [
								'technical-knowledge/blockchain/enterprise/permissioned-ledgers',
								'technical-knowledge/blockchain/production/blockchain-production-engineering'
							]
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: ['technical-knowledge/blockchain/interview/blockchain-interview-questions']
						}
					]
				},
				{
					type: 'category',
					label: '📨 Kafka',
					items: [
						'technical-knowledge/kafka/intro',
						{
							type: 'category',
							label: '🌊 Kafka Streams',
							collapsed: false,
							items: [
								'technical-knowledge/kafka/streams/overview',
								'technical-knowledge/kafka/streams/topology-architecture',
								'technical-knowledge/kafka/streams/invalid-topology-updates',
								'technical-knowledge/kafka/streams/state-stores-rocksdb',
								'technical-knowledge/kafka/streams/redis-external-state-offset-fencing',
								'technical-knowledge/kafka/streams/windowing-joins',
								'technical-knowledge/kafka/streams/processor-api-dlq',
								'technical-knowledge/kafka/streams/spring-boot',
								'technical-knowledge/kafka/streams/production-runbook',
								'technical-knowledge/kafka/streams/interview-questions',
								'technical-knowledge/kafka/advanced/kafka-streams-deep-dive'
							]
						},
						{
							type: 'category',
							label: '🏗️ Core Concepts',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/core/kafka-overview',
								'technical-knowledge/kafka/core/kafka-vs-rabbitmq',
								'technical-knowledge/kafka/core/topic',
								'technical-knowledge/kafka/core/partition',
								'technical-knowledge/kafka/core/kafka-partitioning-strategies',
								'technical-knowledge/kafka/core/scaling-partitions',
								'technical-knowledge/kafka/core/kafka-broker',
								'technical-knowledge/kafka/core/kafka-zero-copy-page-cache',
								'technical-knowledge/kafka/core/replication',
								'technical-knowledge/kafka/core/kraft-vs-zookeeper',
								'technical-knowledge/kafka/core/raft-consensus',
								'technical-knowledge/kafka/core/kafka-producers-consumers'
							]
						},
						{
							type: 'category',
							label: '📤 Producer',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/producer/producer-overview',
								'technical-knowledge/kafka/producer/hash-key-partitions',
								'technical-knowledge/kafka/producer/producer-acks',
								'technical-knowledge/kafka/producer/producer-idempotency',
								'technical-knowledge/kafka/producer/producer-transactions'
							]
						},
						{
							type: 'category',
							label: '📥 Consumer',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/consumer/consumer-overview',
								'technical-knowledge/kafka/consumer/kafka-consumer-poll-loop-configs',
								'technical-knowledge/kafka/consumer/consumer-group',
								'technical-knowledge/kafka/consumer/consumer-lag',
								'technical-knowledge/kafka/consumer/kafka-multi-pod-duplicate-processing',
								'technical-knowledge/kafka/consumer/parallel-consumer'
							]
						},
						{
							type: 'category',
							label: '🔌 Ecosystem',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/advanced/kafka-connect',
								'technical-knowledge/kafka/advanced/kafka-connect-smts',
								'technical-knowledge/kafka/advanced/schema-registry',
								'technical-knowledge/kafka/advanced/kafka-data-governance',
								'technical-knowledge/kafka/advanced/kafka-mirrormaker2',
								'technical-knowledge/kafka/advanced/exactly-once-vs-dedup'
							]
						},
						{
							type: 'category',
							label: '📈 Reliability & Operations',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/advanced/order-messages',
								'technical-knowledge/kafka/advanced/processing-and-ordering',
								'technical-knowledge/kafka/advanced/kafka-exactly-once',
								'technical-knowledge/kafka/advanced/rebalance-storms',
								'technical-knowledge/kafka/advanced/kafka-log-compaction',
								'technical-knowledge/kafka/advanced/kafka-throughput-optimization',
								'technical-knowledge/kafka/advanced/kafka-performance-tuning',
								'technical-knowledge/kafka/advanced/monitoring-operations',
							]
						},
						{
							type: 'category',
							label: '🔐 Security & Governance',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/advanced/kafka-security-authentication',
								'technical-knowledge/kafka/advanced/kafka-security-acls',
								'technical-knowledge/kafka/advanced/kafka-security-best-practices',
							]
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/kafka/interview/interview-core',
								'technical-knowledge/kafka/interview/interview-producer-consumer',
								'technical-knowledge/kafka/interview/interview-advanced',
								'technical-knowledge/kafka/interview/kafka-scenario-based-interview-questions',
							]
						}
					]
				},
				{
					type: 'category',
					label: '🗄️ Database',
					items: [
						'technical-knowledge/database/database-overview',
						{
							type: 'category',
							label: '🧱 Relational Databases',
							collapsed: true,
							items: [
								'technical-knowledge/database/relational-fundamentals',
								'technical-knowledge/database/database-design',
								'technical-knowledge/database/connection-pooling',
								'technical-knowledge/database/advanced-sql',
								'technical-knowledge/database/schema-migrations',
								'technical-knowledge/database/online-ddl-gh-ost-pt-osc-internals',
								'technical-knowledge/database/production-database-antipatterns-hygiene',
							],
						},
						{
							type: 'category',
							label: '⚡ Performance',
							collapsed: true,
							items: [
								'technical-knowledge/database/indexing-query-optimization',
								'technical-knowledge/database/mysql-indexing-beyond-equality',
								'technical-knowledge/database/exporting-large-datasets-streaming-internals',
								'technical-knowledge/database/non-deterministic-order-by-pagination-bugs',
								'technical-knowledge/database/query-optimization-beyond-indexes-upsert-traps',
								'technical-knowledge/database/postgresql-brin-index-guide',
								'technical-knowledge/database/query-planner-optimizer',
								'technical-knowledge/database/performance-monitoring',
							],
						},
						{
							type: 'category',
							label: '⚙️ Internals',
							collapsed: true,
							items: [
								'technical-knowledge/database/acid',
								'technical-knowledge/database/isolation-levels',
								'technical-knowledge/database/transactions-concurrency',
								'technical-knowledge/database/optimistic-vs-pessimistic-lock-deep-dive',
								'technical-knowledge/database/mysql-deadlocks-gap-locks-internals',
								'technical-knowledge/database/long-transactions-undo-mdl-meltdown',
								'technical-knowledge/database/storage-engines-data-structures',
								'technical-knowledge/database/json-columns-mysql-postgresql-internals',
								'technical-knowledge/database/postgresql-heap-storage-architecture',
								'technical-knowledge/database/postgresql-update-locking-mechanics',
								'technical-knowledge/database/postgresql-checkpoint-wal-tuning',
								'technical-knowledge/database/postgresql-wal-replication-lag-playbook',
							],
						},
						{
							type: 'category',
							label: '🌍 Scale & Distribution',
							collapsed: true,
							items: [
								'technical-knowledge/database/replication-partitioning',
								'technical-knowledge/database/nosql-distributed',
								'technical-knowledge/database/sql-vs-nosql-access-patterns',
								'technical-knowledge/database/database-patterns-microservices',
							],
						},
						{
							type: 'category',
							label: '🔎 Specialized',
							collapsed: true,
							items: [
								'technical-knowledge/database/full-text-search',
								'technical-knowledge/database/vector-databases-deep-dive',
								'technical-knowledge/database/data-warehousing-olap',
								'technical-knowledge/database/time-series-databases',
							],
						},
						{
							type: 'category',
							label: '🛠️ Operations',
							collapsed: true,
							items: [
								'technical-knowledge/database/backup-recovery',
								'technical-knowledge/database/database-security',
								'technical-knowledge/database/postgresql-row-level-security-multi-tenant',
							],
						}
					]
				},
				{
					type: 'category',
					label: '⚡ Redis',
					items: [
						'technical-knowledge/redis/redis-overview',
						{
							type: 'category',
							label: '🧱 Core Concepts',
							collapsed: true,
							items: [
								'technical-knowledge/redis/redis-data-types',
								'technical-knowledge/redis/redis-advanced-data-structures',
								'technical-knowledge/redis/redis-ttl-expiry',
								'technical-knowledge/redis/redis-eviction-policies'
							]
						},
						{
							type: 'category',
							label: '🔄 Features & Streaming',
							collapsed: true,
							items: [
								'technical-knowledge/redis/redis-pipeline-transactions',
								'technical-knowledge/redis/redis-pubsub',
								'technical-knowledge/redis/redis-streams',
							]
						},
						{
							type: 'category',
							label: '🏛️ Architecture & Patterns',
							collapsed: true,
							items: [
								'technical-knowledge/redis/redis-distributed-cache',
								'technical-knowledge/redis/redis-session-management',
								'technical-knowledge/redis/redis-as-database',
								'technical-knowledge/redis/redis-distributed-lock',
								'technical-knowledge/redis/redis-lua-scripting-distributed-locks',
								'technical-knowledge/redis/redis-rate-limiting',
								'technical-knowledge/redis/redis-clustering-replication',
								'technical-knowledge/redis/redis-performance-patterns',
							]
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/redis/redis-interview-questions',
							]
						}
					]
				},
				{
					type: 'category',
					label: '🔎 Elasticsearch & ELK',
					items: [
						'technical-knowledge/elasticsearch/elasticsearch-overview',
						'technical-knowledge/elasticsearch/elasticsearch-internals',
						'technical-knowledge/elasticsearch/logstash-kibana-integration',
						'technical-knowledge/elasticsearch/elasticsearch-senior-deep-dive'
					]
				},
				{
					type: 'category',
					label: '⚡ Splunk & SPL',
					items: [
						'technical-knowledge/splunk/splunk-fundamentals',
						'technical-knowledge/splunk/splunk-eval-and-time-bucketing',
						'technical-knowledge/splunk/splunk-advanced-spl-recipes'
					]
				},
				{
					type: 'category',
					label: '🖥️ Operating Systems',
					items: [
						'technical-knowledge/operating-systems/intro',
						{
							type: 'category',
							label: '⚙️ Core Concepts',
							collapsed: true,
							items: [
								'technical-knowledge/operating-systems/processes-and-threads',
								'technical-knowledge/operating-systems/cpu-scheduling',
								'technical-knowledge/operating-systems/memory-management',
								'technical-knowledge/operating-systems/synchronization-and-deadlocks',
							],
						},
						{
							type: 'category',
							label: '🖥️ Storage & I/O',
							collapsed: true,
							items: [
								'technical-knowledge/operating-systems/file-systems-and-io',
								'technical-knowledge/operating-systems/virtual-memory-deep-dive',
							],
						},
						{
							type: 'category',
							label: '🐧 Linux Internals',
							collapsed: true,
							items: [
								'technical-knowledge/operating-systems/linux-internals-and-syscalls',
								'technical-knowledge/operating-systems/networking-and-ipc',
							],
						},
						'technical-knowledge/operating-systems/interview-questions',
					]
				},
				{
					type: 'category',
					label: '🌿 Git & Version Control',
					items: [
						{ type: 'doc', id: 'technical-knowledge/git/intro', label: '🏠 Introduction' },
						{
							type: 'category',
							label: '📦 Basics',
							collapsed: false,
							items: [
								'technical-knowledge/git/basics/status-diff',
								'technical-knowledge/git/basics/add',
								'technical-knowledge/git/basics/commit',
								'technical-knowledge/git/basics/push',
								'technical-knowledge/git/basics/fetch-pull',
							],
						},
						{
							type: 'category',
							label: '🌿 Branching',
							collapsed: false,
							items: [
								'technical-knowledge/git/branching/branches',
								'technical-knowledge/git/branching/merge',
								'technical-knowledge/git/branching/rebase',
								'technical-knowledge/git/branching/conflict-resolution',
							],
						},
						{
							type: 'category',
							label: '🕰️ History & Rewriting',
							collapsed: false,
							items: [
								'technical-knowledge/git/history/log-blame',
								'technical-knowledge/git/history/cherry-pick',
								'technical-knowledge/git/history/squash',
								'technical-knowledge/git/history/fixup',
								'technical-knowledge/git/history/reset-revert',
								'technical-knowledge/git/history/reflog',
							],
						},
						{
							type: 'category',
							label: '🤝 Collaboration',
							collapsed: false,
							items: [
								'technical-knowledge/git/collaboration/remotes',
								'technical-knowledge/git/collaboration/tags',
								'technical-knowledge/git/collaboration/stash',
								'technical-knowledge/git/collaboration/submodules',
							],
						},
						{
							type: 'category',
							label: '⚙️ Advanced',
							collapsed: false,
							items: [
								'technical-knowledge/git/advanced/hooks',
								'technical-knowledge/git/advanced/config-aliases',
								'technical-knowledge/git/advanced/bisect',
								'technical-knowledge/git/advanced/worktree',
							],
						},
						{
							type: 'category',
							label: '🔀 Workflows',
							collapsed: false,
							items: [
								'technical-knowledge/git/workflows/git-flow',
								'technical-knowledge/git/workflows/trunk-based',
								'technical-knowledge/git/workflows/conventional-commits',
								'technical-knowledge/git/workflows/pull-request-best-practices',
							],
						},
					]
				},
				{
					type: 'category',
					label: '🐳 DevOps & Containerization',
					items: [
						'technical-knowledge/devops/devops-intro',
						'technical-knowledge/devops/vm-docker-k8s-explained',
						'technical-knowledge/devops/linux-for-devops',
						{
							type: 'category',
							label: '🐳 Docker',
							collapsed: true,
							items: [
								'technical-knowledge/devops/docker-fundamentals',
								'technical-knowledge/devops/docker-commands',
								'technical-knowledge/devops/dockerfile',
								'technical-knowledge/devops/docker-volumes',
								'technical-knowledge/devops/docker-networking',
								'technical-knowledge/devops/docker-compose',
							],
						},
						{
							type: 'category',
							label: '☸️ Kubernetes',
							collapsed: true,
							items: [
								'technical-knowledge/devops/kubernetes-fundamentals',
								'technical-knowledge/devops/kubernetes-pods',
								'technical-knowledge/devops/kubernetes-workloads',
								'technical-knowledge/devops/kubernetes-configuration',
								'technical-knowledge/devops/kubernetes-storage',
								'technical-knowledge/devops/kubernetes-networking',
							],
						},
						{
							type: 'category',
							label: '🛠️ Tooling',
							collapsed: true,
							items: [
								'technical-knowledge/devops/kubectl-commands',
								'technical-knowledge/devops/helm',
							],
						},
						{
							type: 'category',
							label: '🔧 Infrastructure as Code (IaC)',
							collapsed: true,
							items: [
								'technical-knowledge/devops/terraform',
								'technical-knowledge/devops/ansible',
							],
						},
						{
							type: 'category',
							label: '🚀 CI/CD & Automation',
							collapsed: true,
							items: [
								'technical-knowledge/devops/cicd-github-actions',
								'technical-knowledge/devops/gitops-argocd',
							],
						},
						{
							type: 'category',
							label: '🏗️ Advanced Architecture',
							collapsed: true,
							items: [
								'technical-knowledge/devops/kubernetes-operators',
								'technical-knowledge/devops/kubernetes-admission-webhooks',
								'technical-knowledge/devops/devops-observability',
							],
						},
						{
							type: 'category',
							label: '🎯 Interview Prep',
							collapsed: true,
							items: [
								'technical-knowledge/devops/devops-interview-questions',
							],
						},
					]
				},
				{
					type: 'category',
					label: '☁️ AWS',
					items: [
						'technical-knowledge/aws/overview',
						'technical-knowledge/aws/core-infrastructure-architecture',
						{
							type: 'category',
							label: '🔐 Identity & Access',
							collapsed: true,
							items: [
								'technical-knowledge/aws/iam/index',
								'technical-knowledge/aws/iam/cognito',
								'technical-knowledge/aws/iam/iam-advanced',
							],
						},
						{
							type: 'category',
							label: '🧠 Compute & APIs',
							collapsed: true,
							items: [
								'technical-knowledge/aws/lambda/index',
								'technical-knowledge/aws/lambda/layers-and-versions',
								'technical-knowledge/aws/api-gateway/index',
								'technical-knowledge/aws/appsync',
								'technical-knowledge/aws/beanstalk/index',
								'technical-knowledge/aws/serverless-patterns',
							],
						},
						{
							type: 'category',
							label: '🗄️ Storage & Databases',
							collapsed: true,
							items: [
								'technical-knowledge/aws/rds-aurora',
								'technical-knowledge/aws/dynamodb/index',
								'technical-knowledge/aws/dynamodb/advanced',
								'technical-knowledge/aws/elasticache/index',
								'technical-knowledge/aws/s3/index',
								'technical-knowledge/aws/s3/advanced',
							],
						},
						{
							type: 'category',
							label: '📨 Messaging & Workflows',
							collapsed: true,
							items: [
								'technical-knowledge/aws/messaging/sqs',
								'technical-knowledge/aws/messaging/sns',
								'technical-knowledge/aws/messaging/kinesis',
								'technical-knowledge/aws/step-functions/index',
							],
						},
						{
							type: 'category',
							label: '🛠️ DevOps & Infrastructure',
							collapsed: true,
							items: [
								'technical-knowledge/aws/cloudformation/index',
								'technical-knowledge/aws/cloudformation/cloudfront',
								'technical-knowledge/aws/cloudformation/sam',
								'technical-knowledge/aws/cicd/index',
								'technical-knowledge/aws/cicd/code-build',
								'technical-knowledge/aws/cicd/code-deploy',
								'technical-knowledge/aws/cicd/code-pipeline',
								'technical-knowledge/aws/containers/ecs-ecr',
								'technical-knowledge/aws/vpc-for-developers',
							],
						},
						{
							type: 'category',
							label: '📈 Monitoring & Security',
							collapsed: true,
							items: [
								'technical-knowledge/aws/monitoring/cloudwatch',
								'technical-knowledge/aws/monitoring/cloudtrail',
								'technical-knowledge/aws/monitoring/x-ray',
								'technical-knowledge/aws/security/kms',
								'technical-knowledge/aws/security/secrets-manager',
								'technical-knowledge/aws/security/ssm-parameter-store',
							],
						},
						{
							type: 'category',
							label: '💻 SDK & Developer Tools',
							collapsed: true,
							items: [
								'technical-knowledge/aws/aws-sdk-java',
							],
						},
						{
							type: 'category',
							label: '🎯 Exam Prep',
							collapsed: true,
							items: [
								'technical-knowledge/aws/dva-c02-roadmap',
								'technical-knowledge/aws/exam-tips',
								'technical-knowledge/aws/mock-exam',
							],
						},
					],
				}
			]
		},
		{
			type: 'category',
			label: '💼 Non-Technical Knowledge',
			collapsed: true,
			items: [
				{
					type: 'category',
					label: 'Software Development Life Cycle (SDLC)',
					items: [
						{
							type: 'doc',
							id: 'non-technical-knowledge/sdlc/intro',
							label: '🏠 Introduction',
						},
						{
							type: 'category',
							label: '📋 SDLC Phases',
							collapsed: false,
							items: [
								'non-technical-knowledge/sdlc/phases/planning',
								'non-technical-knowledge/sdlc/phases/requirements',
								'non-technical-knowledge/sdlc/phases/system-design',
								'non-technical-knowledge/sdlc/phases/development',
								'non-technical-knowledge/sdlc/phases/testing',
								'non-technical-knowledge/sdlc/phases/deployment',
								'non-technical-knowledge/sdlc/phases/maintenance',
							],
						},
						{
							type: 'category',
							label: '🧪 Testing Strategy',
							collapsed: false,
							items: [
								'non-technical-knowledge/sdlc/testing/unit-testing',
								'non-technical-knowledge/sdlc/testing/integration-testing',
								'non-technical-knowledge/sdlc/testing/regression-testing',
								'non-technical-knowledge/sdlc/testing/end-to-end-testing',
								'non-technical-knowledge/sdlc/testing/inflight-testing',
								'non-technical-knowledge/sdlc/testing/component-performance-testing',
							],
						},
						{
							type: 'category',
							label: '🚀 Deployment Strategy',
							collapsed: false,
							items: [
								'non-technical-knowledge/sdlc/deployment/roll-forward',
								'non-technical-knowledge/sdlc/deployment/roll-backward',
								'non-technical-knowledge/sdlc/deployment/deployment-configuration-verification',
							],
						},
						{
							type: 'category',
							label: '📊 Reports',
							collapsed: false,
							items: [
								'non-technical-knowledge/sdlc/reports/test-summary-report',
							],
						},
					]
				},
				{
					type: 'category',
					label: '🏃 Agile & Scrum Framework',
					collapsed: false,
					items: [
						'non-technical-knowledge/agile-scrum/intro',
						'non-technical-knowledge/agile-scrum/scrum-framework',
						'non-technical-knowledge/agile-scrum/estimation-metrics',
					],
				},
				{
					type: 'category',
					label: '🏢 Modern Way of Working (WoW)',
					collapsed: false,
					items: [
						'non-technical-knowledge/agile-scrum/ways-of-working',
					],
				},
			]
		},
		{
			type: 'category',
			label: '🚀 Coding Interview Prep',
			collapsed: true,
			items: [
				{
					type: 'doc',
					id: 'technical-knowledge/coding-interview-prep/intro',
					label: '🚀 Getting Started',
				},
				{
					type: 'doc',
					id: 'technical-knowledge/coding-interview-prep/dsa-patterns-handbook',
					label: '📘 Quick Handbook (20+ Patterns)',
				},
				{
					type: 'category',
					label: '📦 Fundamentals',
					collapsed: false,
					items: [
						'technical-knowledge/coding-interview-prep/array/array',
						'technical-knowledge/coding-interview-prep/linked-list/linked-list',
						'technical-knowledge/coding-interview-prep/stack/stack',
						'technical-knowledge/coding-interview-prep/sorting/sorting',
					],
				},
				{
					type: 'category',
					label: '🎯 Core Patterns',
					collapsed: false,
					items: [
						'technical-knowledge/coding-interview-prep/two-pointers/two-pointers',
						'technical-knowledge/coding-interview-prep/sliding-window/sliding-window',
						'technical-knowledge/coding-interview-prep/prefix-sum/prefix-sum',
						'technical-knowledge/coding-interview-prep/binary-search/binary-search',
						'technical-knowledge/coding-interview-prep/matrices/matrices',
					],
				},
				{
					type: 'category',
					label: '🌲 Trees & Graphs',
					collapsed: false,
					items: [
						'technical-knowledge/coding-interview-prep/tree/tree',
						'technical-knowledge/coding-interview-prep/bfs/bfs',
						'technical-knowledge/coding-interview-prep/dfs/dfs',
						'technical-knowledge/coding-interview-prep/graph/graph',
						'technical-knowledge/coding-interview-prep/union-find/union-find',
						'technical-knowledge/coding-interview-prep/trie/trie',
					],
				},
				{
					type: 'category',
					label: '⚡ Advanced Patterns',
					collapsed: false,
					items: [
						'technical-knowledge/coding-interview-prep/heap/heap',
						'technical-knowledge/coding-interview-prep/backtracking/backtracking',
						'technical-knowledge/coding-interview-prep/dynamic-programming/dynamic-programming',
						'technical-knowledge/coding-interview-prep/greedy/greedy',
						'technical-knowledge/coding-interview-prep/bit-manipulation/bit-manipulation',
						'technical-knowledge/coding-interview-prep/monotonic-stack/monotonic-stack',
						'technical-knowledge/coding-interview-prep/intervals/intervals',
					],
				},
				{
					type: 'category',
					label: '🎯 Frequently Asked Interview Questions',
					collapsed: true,
					items: [
						{
							type: 'category',
							label: '☕ Core Java',
							collapsed: true,
							items: [
								'technical-knowledge/interview-questions/java/java-interview-questions',
								'technical-knowledge/interview-questions/java/break-singleton-java',
								'technical-knowledge/interview-questions/java/concurrent-collections-interview',
								'technical-knowledge/interview-questions/java/concurrent-collections-tricky',
								'technical-knowledge/interview-questions/java/exception-handling-advanced',
								'technical-knowledge/interview-questions/java/experienced-java-backend-interview',
								'technical-knowledge/interview-questions/java/java-8-optional-crud',
								'technical-knowledge/interview-questions/java/java-8-tricky-interview-questions',
								'technical-knowledge/interview-questions/java/java-collections-differences',
								'technical-knowledge/interview-questions/java/java-collections-interview',
								'technical-knowledge/interview-questions/java/java-collections-interview-p2',
								'technical-knowledge/interview-questions/java/java-comprehensive-interview',
								'technical-knowledge/interview-questions/java/java-experienced-interview-p1',
								'technical-knowledge/interview-questions/java/java-lead-interview-scenarios',
								'technical-knowledge/interview-questions/java/java-multithreading-interview',
								'technical-knowledge/interview-questions/java/java-runtime-exceptions',
								'technical-knowledge/interview-questions/java/java-string-basics',
								'technical-knowledge/interview-questions/java/java-string-rotation',
								'technical-knowledge/interview-questions/java/java-date-time-api',
								'technical-knowledge/interview-questions/java/java-tricky-core-questions',
								'technical-knowledge/interview-questions/java/spring-boot-interview',
								'technical-knowledge/interview-questions/java/spring-boot-real-time-questions',
								'technical-knowledge/interview-questions/java/sql-interview-questions',
								'technical-knowledge/interview-questions/java/tricky-java-interview',
							]
						},
						{
							type: 'category',
							label: '🧠 Grokking Java Answers',
							collapsed: true,
							items: [
								'technical-knowledge/interview-questions/grokking-java/java-interview-answers-part-1',
								'technical-knowledge/interview-questions/grokking-java/java-interview-answers-part-2',
								'technical-knowledge/interview-questions/grokking-java/java-interview-answers-part-3',
								'technical-knowledge/interview-questions/grokking-java/java-interview-answers-part-4',
								'technical-knowledge/interview-questions/grokking-java/java-interview-answers-part-5',
							]
						},
						{
							type: 'category',
							label: '💼 General Java/Spring Boot Interviews',
							collapsed: true,
							items: [
								'technical-knowledge/interview-questions/genz-career/java-collections-interview-questions',
								'technical-knowledge/interview-questions/genz-career/java-interview-questions-100',
								'technical-knowledge/interview-questions/genz-career/java-interview-questions-trickiest',
								'technical-knowledge/interview-questions/genz-career/java-oops-interview-guide',
								'technical-knowledge/interview-questions/genz-career/java-multithreading-interview-guide',
								{
									type: 'category',
									label: '🧪 Mock',
									collapsed: true,
									items: [
										'technical-knowledge/interview-questions/genz-career/mock/accenture-java-springboot-interview-3-years',
										'technical-knowledge/interview-questions/genz-career/mock/cognizant-java-developer-interview-3-years',
										'technical-knowledge/interview-questions/genz-career/mock/epam-java-developer-interview-experience',
										'technical-knowledge/interview-questions/genz-career/mock/hcl-java-developer-interview-experience',
										'technical-knowledge/interview-questions/genz-career/mock/ibm-java-springboot-interview-3-years',
										'technical-knowledge/interview-questions/genz-career/mock/tcs-ninja-nqt-interview-experience',
										'technical-knowledge/interview-questions/genz-career/mock/paytm-java-developer-interview-first-round',
										'technical-knowledge/interview-questions/genz-career/mock/tcs-java-springboot-interview-3-years',
										'technical-knowledge/interview-questions/genz-career/mock/wipro-java-springboot-interview-3-years',
										'technical-knowledge/interview-questions/genz-career/mock-interview/java-spring-boot-14-years-interview-detailed'
									]
								},
								{
									type: 'category',
									label: '🚀 Spring Boot',
									collapsed: true,
									items: [
										'technical-knowledge/interview-questions/genz-career/spring-boot/real-time-spring-boot-interview-questions',
										'technical-knowledge/interview-questions/genz-career/spring-boot/scenario-based-springboot-interview-questions',
										'technical-knowledge/interview-questions/genz-career/spring-boot/spring-boot-tricky-interview-questions',
										'technical-knowledge/interview-questions/genz-career/spring-boot/top-spring-security-interview-questions'
									]
								}
							]
						},
						{
							type: 'category',
							label: '🏢 Company (👑 Premium)',
							collapsed: true,
							items: [
								'company/accenture-java-developer-interview-questions',
								'company/airtel-java-developer-interview-questions',
								'company/bajaj-finserv-java-developer-interview-questions',
								'company/capgemini-java-developer-interview-questions',
								'company/citi-java-developer-interview-questions',
								'company/coforge-java-developer-interview-22lpa',
								'company/cognizant-fresher-java-developer-interview',
								'company/deloitte-java-developer-interview-questions',
								'company/epam-java-developer-interview-22lpa',
								'company/exl-java-developer-interview-questions',
								'company/genpact-java-developer-interview-questions',
								'company/hashedin-java-developer-interview-questions',
								'company/hcl-java-fullstack-developer-interview',
								'company/ibm-java-developer-interview-experience',
								'company/infosys-java-developer-interview-17lpa',
								'company/java-developer-interview-iris',
								'company/ltimindtree-java-developer-interview-questions',
								'company/mastercard-java-developer-interview-questions',
								'company/mphasis-java-developer-interview-questions',
								'company/nagarro-java-developer-interview-questions',
								'company/ntt-data-java-developer-interview',
								'company/oracle-java-developer-interview-questions',
								'company/paytm-java-developer-interview-questions',
								'company/photon-java-developer-interview-questions',
								'company/pwc-java-developer-interview-questions',
								'company/sopra-steria-java-developer-interview-questions',
								'company/tcs-java-developer-interview-13lpa',
								'company/tech-mahindra-java-developer-interview',
								'company/ukg-java-developer-interview-questions',
								'company/walmart-java-developer-interview-30lpa',
								'company/wipro-fullstack-java-developer-interview'
							]
						},
					]
				}
			]
		},
		{
			type: 'category',
			label: '🎭 Behavioral Interview',
			collapsed: true,
			items: [
				'technical-knowledge/interview-questions/behavioral/behavioral-interview-overview',
				'technical-knowledge/interview-questions/behavioral/behavioral-star-method',
				'technical-knowledge/interview-questions/behavioral/behavioral-story-bank',
				'technical-knowledge/interview-questions/behavioral/behavioral-conflict-failure',
				'technical-knowledge/interview-questions/behavioral/behavioral-questions-to-ask',
				'technical-knowledge/interview-questions/behavioral/behavioral-top-50-questions',
				'technical-knowledge/interview-questions/behavioral/behavioral-amazon-lp',
				'technical-knowledge/interview-questions/behavioral/behavioral-google-meta-microsoft',
				'technical-knowledge/interview-questions/behavioral/behavioral-common-mistakes'
			]
		},
		{
			type: 'category',
			label: '📈 DSA Roadmap',
			collapsed: true,
			items: [
				{
					type: 'category',
					label: '🧠 DSA Roadmap (20 Weeks)',
					items: [
						'technical-knowledge/dsa/20-week-dsa-roadmap-intro',
						'technical-knowledge/dsa/week-1-arrays-strings-prefix-sums',
						'technical-knowledge/dsa/week-2-two-pointers-sliding-window',
						'technical-knowledge/dsa/week-3-linked-lists-pointers',
						'technical-knowledge/dsa/week-4-hash-tables-sets',
						'technical-knowledge/dsa/week-5-stacks-queues-monotonic',
						'technical-knowledge/dsa/week-6-binary-trees-bst',
						'technical-knowledge/dsa/week-7-graph-foundations',
						'technical-knowledge/dsa/week-8-advanced-graph-concepts',
						'technical-knowledge/dsa/week-9-binary-search',
						'technical-knowledge/dsa/week-10-recursion-backtracking',
						'technical-knowledge/dsa/week-11-intervals-sweep-line',
						'technical-knowledge/dsa/week-12-heaps-greedy',
						'technical-knowledge/dsa/week-13-dynamic-programming-1d',
						'technical-knowledge/dsa/week-14-dynamic-programming-2d',
						'technical-knowledge/dsa/week-15-advanced-sliding-windows',
						'technical-knowledge/dsa/week-16-tries-prefix-trees',
						'technical-knowledge/dsa/week-17-shortest-paths-mst',
						'technical-knowledge/dsa/week-18-disjoint-set-union',
						'technical-knowledge/dsa/week-19-bit-manipulation-math',
						'technical-knowledge/dsa/week-20-comprehensive-review-systems',
					],
				}
			]
		},
		{
			type: 'category',
			label: '🏢 LeetCode Company (👑 Premium)',
			collapsed: true,
			items: [
				{
					type: 'autogenerated',
					dirName: 'technical-knowledge/dsa/leetcode-companywise',
				},
			]
		},
		{
			type: 'category',
			label: '📚 Software Engineer Books',
			collapsed: true,
			items: [
				{
					type: 'category',
					label: '☕ Effective Java',
					collapsed: true,
					items: [
						'books/effective-java/introduction',
						'books/effective-java/items-index',
						'books/effective-java/chapter-02-creating-destroying-objects',
						'books/effective-java/chapter-03-methods-common-to-all-objects',
						'books/effective-java/chapter-04-classes-and-interfaces',
						'books/effective-java/chapter-05-generics',
						'books/effective-java/chapter-06-enums-and-annotations',
						'books/effective-java/chapter-07-lambdas-and-streams',
						'books/effective-java/chapter-08-methods',
						'books/effective-java/chapter-09-general-programming',
						'books/effective-java/chapter-10-exceptions',
						'books/effective-java/chapter-11-concurrency',
						'books/effective-java/chapter-12-serialization'
					]
				},
				{
					type: 'category',
					label: '📖 Clean Code',
					collapsed: true,
					items: [
						{
							type: 'doc',
							id: 'books/clean-code/intro',
							label: '📖 Introduction',
						},
						{
							type: 'category',
							label: '🧭 Part I — Clean Code Principles',
							collapsed: false,
							items: [
								'books/clean-code/chapter-01-clean-code',
								'books/clean-code/chapter-02-meaningful-names',
								'books/clean-code/chapter-03-functions',
								'books/clean-code/chapter-04-comments',
								'books/clean-code/chapter-05-formatting',
							],
						},
						{
							type: 'category',
							label: '🛠️ Part II — Beyond the Basics',
							collapsed: false,
							items: [
								'books/clean-code/chapter-06-objects-data-structures',
								'books/clean-code/chapter-07-error-handling',
								'books/clean-code/chapter-08-boundaries',
								'books/clean-code/chapter-09-unit-tests',
								'books/clean-code/chapter-10-classes',
							],
						},
						{
							type: 'category',
							label: '🏛️ Part III — Architecture & Design',
							collapsed: false,
							items: [
								'books/clean-code/chapter-11-systems',
								'books/clean-code/chapter-12-emergence',
								'books/clean-code/chapter-13-concurrency',
							],
						},
						{
							type: 'category',
							label: '🧪 Part IV — Case Studies',
							collapsed: false,
							items: [
								'books/clean-code/chapter-14-successive-refinement',
								'books/clean-code/chapter-15-junit-internals',
								'books/clean-code/chapter-16-refactoring-serialdate',
							],
						},
						{
							type: 'doc',
							id: 'books/clean-code/chapter-17-smells-and-heuristics',
							label: '🔍 Chapter 17: Smells & Heuristics',
						},
					]
				},
				{
					type: 'category',
					label: '🗃️ Designing Data-Intensive Applications',
					collapsed: true,
					items: [
						{
							type: 'doc',
							id: 'books/ddia/intro',
							label: '📖 Introduction',
						},
						{
							type: 'category',
							label: '📦 Part I — Foundations',
							collapsed: false,
							items: [
								'books/ddia/part1-foundations/chapter-01',
								'books/ddia/part1-foundations/chapter-02',
								'books/ddia/part1-foundations/chapter-03',
								'books/ddia/part1-foundations/chapter-04',
							],
						},
						{
							type: 'category',
							label: '🌐 Part II — Distributed Data',
							collapsed: false,
							items: [
								'books/ddia/part2-distributed-data/chapter-05',
								'books/ddia/part2-distributed-data/chapter-06',
								'books/ddia/part2-distributed-data/chapter-07',
								'books/ddia/part2-distributed-data/chapter-08',
								'books/ddia/part2-distributed-data/chapter-09',
							],
						},
						{
							type: 'category',
							label: '🔄 Part III — Derived Data',
							collapsed: false,
							items: [
								'books/ddia/part3-derived-data/chapter-10',
								'books/ddia/part3-derived-data/chapter-11',
								'books/ddia/part3-derived-data/chapter-12',
							],
						},
					]
				},
				{
					type: 'category',
					label: '📙 Clean Architecture',
					collapsed: true,
					items: [
						'books/clean-architecture/intro',
						{
							type: 'category',
							label: 'Part I — Introduction',
							collapsed: false,
							items: [
								'books/clean-architecture/part1-introduction/chapter-01-design-and-architecture',
								'books/clean-architecture/part1-introduction/chapter-02-two-values',
							],
						},
						{
							type: 'category',
							label: 'Part II — Programming Paradigms',
							collapsed: false,
							items: [
								'books/clean-architecture/part2-programming-paradigms/chapter-03-paradigm-overview',
								'books/clean-architecture/part2-programming-paradigms/chapter-04-structured-programming',
								'books/clean-architecture/part2-programming-paradigms/chapter-05-oop',
								'books/clean-architecture/part2-programming-paradigms/chapter-06-functional-programming',
							],
						},
						{
							type: 'category',
							label: 'Part III — Design Principles (SOLID)',
							collapsed: false,
							items: [
								'books/clean-architecture/part3-design-principles/chapter-07-srp',
								'books/clean-architecture/part3-design-principles/chapter-08-ocp',
								'books/clean-architecture/part3-design-principles/chapter-09-lsp',
								'books/clean-architecture/part3-design-principles/chapter-10-isp',
								'books/clean-architecture/part3-design-principles/chapter-11-dip',
							],
						},
						{
							type: 'category',
							label: 'Part IV — Component Principles',
							collapsed: false,
							items: [
								'books/clean-architecture/part4-component-principles/chapter-12-components',
								'books/clean-architecture/part4-component-principles/chapter-13-component-cohesion',
								'books/clean-architecture/part4-component-principles/chapter-14-component-coupling',
							],
						},
						{
							type: 'category',
							label: 'Part V — Architecture',
							collapsed: false,
							items: [
								'books/clean-architecture/part5-architecture/chapter-15-what-is-architecture',
								'books/clean-architecture/part5-architecture/chapter-16-independence',
								'books/clean-architecture/part5-architecture/chapter-17-20-boundaries',
								'books/clean-architecture/part5-architecture/chapter-21-25-screaming-clean',
								'books/clean-architecture/part5-architecture/chapter-27-29-services-testing',
							],
						},
						{
							type: 'category',
							label: 'Part VI — Details & Case Study',
							collapsed: false,
							items: [
								'books/clean-architecture/part6-details/chapter-30-32-details',
								'books/clean-architecture/part6-details/chapter-33-34-case-study',
							],
						},
					]
				},
				{
					type: 'category',
					label: '☕ OCP Java SE 21 Study Guide',
					collapsed: true,
					items: [
						'books/ocp/intro',
						'books/ocp/exam-tips',
						{
							type: 'category',
							label: '🧱 Part I — Language Foundations',
							collapsed: false,
							items: [
								'books/ocp/chapters/chapter-01',
								'books/ocp/chapters/chapter-02',
								'books/ocp/chapters/chapter-03',
								'books/ocp/chapters/chapter-04',
								'books/ocp/chapters/chapter-05',
							],
						},
						{
							type: 'category',
							label: '🏗️ Part II — Object-Oriented Design',
							collapsed: false,
							items: [
								'books/ocp/chapters/chapter-06',
								'books/ocp/chapters/chapter-07',
							],
						},
						{
							type: 'category',
							label: '⚡ Part III — Functional & Streams',
							collapsed: false,
							items: [
								'books/ocp/chapters/chapter-08',
								'books/ocp/chapters/chapter-09',
								'books/ocp/chapters/chapter-10',
							],
						},
						{
							type: 'category',
							label: '🔧 Part IV — Advanced Java',
							collapsed: false,
							items: [
								'books/ocp/chapters/chapter-11',
								'books/ocp/chapters/chapter-12',
								'books/ocp/chapters/chapter-13',
								'books/ocp/chapters/chapter-14',
							],
						},
					]
				}
			]
		},
		{
			type: 'category',
			label: '🏦 Banking & Finance',
			collapsed: true,
			items: [
				{ type: 'doc', id: 'technical-knowledge/banking/overview', label: '🏦 Overview' },
				{
					type: 'category',
					label: '🎓 New Learner Guide',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/payment_lifecycle_101', label: 'Payment Lifecycle 101' },
						{ type: 'doc', id: 'technical-knowledge/banking/banking_roles', label: 'Roles & Teams' },
						{ type: 'doc', id: 'technical-knowledge/banking/glossary', label: 'A-Z Glossary' },
					]
				},
				{
					type: 'category',
					label: '📨 ISO 20022 Messages',
					collapsed: true,
					items: [
						{
							type: 'category',
							label: '💸 Payment Initiation (pain)',
							collapsed: true,
							items: [
								{ type: 'doc', id: 'technical-knowledge/banking/pain001', label: 'pain.001 - Credit Transfer Initiation' },
								{ type: 'doc', id: 'technical-knowledge/banking/pain004', label: 'pain.004 - Clarification' },
								{ type: 'doc', id: 'technical-knowledge/banking/pain007_pacs007', label: 'pain.007 / pacs.007 - Reversal' }
							]
						},
						{
							type: 'category',
							label: '🏦 Payment Clearing & Settlement (pacs)',
							collapsed: true,
							items: [
								{ type: 'doc', id: 'technical-knowledge/banking/pacs008', label: 'pacs.008 - FI-to-FI Credit Transfer' },
								{ type: 'doc', id: 'technical-knowledge/banking/pacs002', label: 'pacs.002 - FI-to-FI Status Report' },
								{ type: 'doc', id: 'technical-knowledge/banking/pacs004', label: 'pacs.004 - Payment Return' }
							]
						},
						{
							type: 'category',
							label: '📒 Cash Management (camt)',
							collapsed: true,
							items: [
								{ type: 'doc', id: 'technical-knowledge/banking/camt054', label: 'camt.054 - Debit/Credit Notification' },
								{ type: 'doc', id: 'technical-knowledge/banking/camt053', label: 'camt.053 - Account Statement' },
								{ type: 'doc', id: 'technical-knowledge/banking/camt055_camt056', label: 'camt.055 / camt.056 - Cancellation' }
							]
						}
					]
				},
				{
					type: 'category',
					label: '🔄 ISO 20022 Migration',
					collapsed: true,
					items: [{ type: 'doc', id: 'technical-knowledge/banking/iso20022_migration', label: 'MT to MX Migration Guide' }]
				},
				{
					type: 'category',
					label: '💸 Payment Flows',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/inbound', label: 'Inbound Payments' },
						{ type: 'doc', id: 'technical-knowledge/banking/outbound', label: 'Outbound Payments' },
						{ type: 'doc', id: 'technical-knowledge/banking/onus', label: 'On-Us Transactions' },
						{ type: 'doc', id: 'technical-knowledge/banking/offus', label: 'Off-Us Transactions' }
					]
				},
				{
					type: 'category',
					label: '🛤️ Payment Rails & Networks',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/npp', label: 'NPP - New Payments Platform' },
						{ type: 'doc', id: 'technical-knowledge/banking/payto', label: 'PayTo - Account Mandates' },
						{ type: 'doc', id: 'technical-knowledge/banking/becs', label: 'BECS Direct Entry' },
						{ type: 'doc', id: 'technical-knowledge/banking/swift', label: 'SWIFT - International' },
						{ type: 'doc', id: 'technical-knowledge/banking/rtgs', label: 'RTGS & High-Value Clearing' },
						{ type: 'doc', id: 'technical-knowledge/banking/direct_debit', label: 'Direct Debit (BECS & PayTo)' },
						{ type: 'doc', id: 'technical-knowledge/banking/bpay', label: 'BPAY - Bill Payments' }
					]
				},
				{
					type: 'category',
					label: '🏛️ Parties & Institutions',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/debtor', label: 'Debtor & Creditor' },
						{ type: 'doc', id: 'technical-knowledge/banking/fis', label: 'Financial Institutions' },
						{ type: 'doc', id: 'technical-knowledge/banking/correspondent_banking', label: 'Correspondent Banking' },
						{ type: 'doc', id: 'technical-knowledge/banking/account_types', label: 'Account Types' },
						{ type: 'doc', id: 'technical-knowledge/banking/core_banking', label: 'Core Banking System (CBS)' }
					]
				},
				{
					type: 'category',
					label: '📒 Accounting & Posting',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/debit_post', label: 'Debit Posting' },
						{ type: 'doc', id: 'technical-knowledge/banking/credit_post', label: 'Credit Posting' },
						{ type: 'doc', id: 'technical-knowledge/banking/debit_reversal', label: 'Debit Reversal' },
						{ type: 'doc', id: 'technical-knowledge/banking/payment_return', label: 'Payment Return' },
						{ type: 'doc', id: 'technical-knowledge/banking/fx', label: 'FX in Payments' },
						{ type: 'doc', id: 'technical-knowledge/banking/interest_fees', label: 'Interest & Fees' }
					]
				},
				{
					type: 'category',
					label: '⚖️ Clearing & Settlement',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/clearing', label: 'Clearing' },
						{ type: 'doc', id: 'technical-knowledge/banking/settlement', label: 'Settlement' },
						{ type: 'doc', id: 'technical-knowledge/banking/liquidity', label: 'Liquidity Management' }
					]
				},
				{
					type: 'category',
					label: '💳 Cards',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/cards', label: 'Cards Overview & Schemes' },
						{ type: 'doc', id: 'technical-knowledge/banking/card_anatomy_emv', label: 'Card Anatomy & EMV Cryptography' },
						{ type: 'doc', id: 'technical-knowledge/banking/card_iso8583', label: 'ISO 8583 & AS 2805 Protocols' },
						{ type: 'doc', id: 'technical-knowledge/banking/card_clearing_settlement', label: 'SMS vs DMS, Clearing & Interchange' },
						{ type: 'doc', id: 'technical-knowledge/banking/card_tokenization_3ds', label: 'Network Tokenization & 3-D Secure' },
						{ type: 'doc', id: 'technical-knowledge/banking/card_disputes_lcr', label: 'Disputes, Chargebacks & LCR' },
					]
				},
				{
					type: 'category',
					label: '🛡️ Risk & Compliance',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/fraud', label: 'Fraud Detection & Prevention' },
						{ type: 'doc', id: 'technical-knowledge/banking/cop', label: 'Confirmation of Payee (CoP)' },
						{ type: 'doc', id: 'technical-knowledge/banking/sanction', label: 'Sanctions Screening' },
						{ type: 'doc', id: 'technical-knowledge/banking/aml_kyc', label: 'AML, CTF & KYC' },
						{ type: 'doc', id: 'technical-knowledge/banking/regulatory_reporting', label: 'Regulatory Reporting' }
					]
				},
				{
					type: 'category',
					label: '⚙️ Operations',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/reconciliation', label: 'Reconciliation' },
						{ type: 'doc', id: 'technical-knowledge/banking/payment_exceptions', label: 'Exceptions & Investigations' },
						{ type: 'doc', id: 'technical-knowledge/banking/error_codes', label: 'Error Codes Reference' }
					]
				},
				{
					type: 'category',
					label: '🧑‍💻 Engineering',
					collapsed: true,
					items: [
						{ type: 'doc', id: 'technical-knowledge/banking/idempotency', label: 'Idempotency & Resilience' },
						{ type: 'doc', id: 'technical-knowledge/banking/payment_security', label: 'Payment Security & Cryptography' },
						{ type: 'doc', id: 'technical-knowledge/banking/payment_hub', label: 'Payment Hub Architecture' },
						{ type: 'doc', id: 'technical-knowledge/banking/testing_banking', label: 'Testing in Payments' }
					]
				},
				{
					type: 'category',
					label: '🚀 Modern Banking',
					collapsed: true,
					items: [{ type: 'doc', id: 'technical-knowledge/banking/open_banking', label: 'Open Banking & CDR' }]
				}

			]
		},
		{
			type: 'category',
			label: '🤖 AI Agents & Vibe Coding',
			collapsed: true,
			items: [
				'technical-knowledge/ai-agents/overview',
				{
					type: 'category',
					label: '🧠 AI, LLM & RL Foundations',
					collapsed: false,
					items: [
						'technical-knowledge/ai-agents/ai-ml-fundamentals',
						'technical-knowledge/ai-agents/llm-internals-deep-dive',
						'technical-knowledge/ai-agents/reinforcement-learning-fundamentals',
						'technical-knowledge/ai-agents/llm-training-rlhf-rlvr-jev',
					],
				},
				'technical-knowledge/ai-agents/mcp-and-agentic-ai',
				'technical-knowledge/ai-agents/rag-fundamentals',
				'technical-knowledge/ai-agents/agents',
				'technical-knowledge/ai-agents/skills',
				'technical-knowledge/ai-agents/harness',
				'technical-knowledge/ai-agents/vibe-coding',
				'technical-knowledge/ai-agents/spec-driven-agentic-coding',
				'technical-knowledge/ai-agents/prompt-engineering',
				'technical-knowledge/ai-agents/prompt-caching',
				'technical-knowledge/ai-agents/ai-tools-landscape',
				'technical-knowledge/ai-agents/context-engineering',
				'technical-knowledge/ai-agents/loop-engineering',
				'technical-knowledge/ai-agents/ai-agent-interview-questions'
			]
		},

		{
			type: 'doc',
			id: 'suggestions',
			label: '💡 Suggestions'
		}
	]
}

export default sidebars
