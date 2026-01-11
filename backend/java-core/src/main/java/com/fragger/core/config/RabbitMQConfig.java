package com.fragger.core.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ configuration for async demo processing.
 * Queue: demo.parsing - receives demo parsing jobs
 * Exchange: fragger.direct - routes messages to queues
 */
@Configuration
public class RabbitMQConfig {

    public static final String DEMO_PARSING_QUEUE = "demo.parsing";
    public static final String DEMO_PARSING_EXCHANGE = "fragger.direct";
    public static final String DEMO_PARSING_ROUTING_KEY = "demo.parse";

    @Bean
    public Queue demoParsingQueue() {
        return QueueBuilder.durable(DEMO_PARSING_QUEUE)
                .withArgument("x-dead-letter-exchange", "fragger.dlx")
                .withArgument("x-dead-letter-routing-key", "demo.parse.failed")
                .build();
    }

    @Bean
    public DirectExchange fraggerExchange() {
        return new DirectExchange(DEMO_PARSING_EXCHANGE);
    }

    @Bean
    public Binding demoParsingBinding(Queue demoParsingQueue, DirectExchange fraggerExchange) {
        return BindingBuilder.bind(demoParsingQueue)
                .to(fraggerExchange)
                .with(DEMO_PARSING_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
}
