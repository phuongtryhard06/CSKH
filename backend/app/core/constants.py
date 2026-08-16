from enum import Enum


class PriorityLevel(str, Enum):
    P1 = "P1"  # Critical
    P2 = "P2"  # High
    P3 = "P3"  # Medium
    P4 = "P4"  # Low


class TicketStatus(str, Enum):
    NEW = "NEW"
    PROCESSING = "PROCESSING"
    WAITING_CUSTOMER = "WAITING_CUSTOMER"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"


class DefaultCategories(str, Enum):
    ACCOUNT_AUTH = "ACCOUNT_AUTH"
    SOFTWARE_BUG = "SOFTWARE_BUG"
    NETWORK_INFRA = "NETWORK_INFRA"
    ACCESS_RESOURCE = "ACCESS_RESOURCE"
    TECH_GUIDE = "TECH_GUIDE"


class RoleEnum(str, Enum):
    ADMIN = "ADMIN"
    AGENT = "AGENT"
    CUSTOMER = "CUSTOMER"
