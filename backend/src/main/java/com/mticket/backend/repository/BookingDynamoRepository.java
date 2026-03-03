package com.mticket.backend.repository;

import com.mticket.backend.model.BookingItem;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbEnhancedClient;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.TableSchema;
import software.amazon.awssdk.enhanced.dynamodb.Key;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public class BookingDynamoRepository {

    private final DynamoDbEnhancedClient dynamoDbEnhancedClient;
    private final DynamoDbTable<BookingItem> bookingTable;

    public BookingDynamoRepository(DynamoDbEnhancedClient dynamoDbEnhancedClient) {
        this.dynamoDbEnhancedClient = dynamoDbEnhancedClient;
        this.bookingTable = dynamoDbEnhancedClient.table("BookingItem", TableSchema.fromBean(BookingItem.class));
    }

    public BookingItem save(BookingItem booking) {
        if (booking.getId() == null) {
            booking.setId(UUID.randomUUID().toString());
        }
        bookingTable.putItem(booking);
        return booking;
    }

    public BookingItem findById(String id) {
        Key key = Key.builder().partitionValue(id).build();
        return bookingTable.getItem(key);
    }

    public List<BookingItem> findAll() {
        return bookingTable.scan().items().stream().toList();
    }
}
