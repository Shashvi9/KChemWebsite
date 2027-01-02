from fastapi import APIRouter

from app.api.v1.endpoints import products, categories, sample_requests, admin_auth, admin_customers, admin_leads, inquiries

api_router = APIRouter()
api_router.include_router(products.router, prefix="/products", tags=["products"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
api_router.include_router(sample_requests.router, prefix="/sample-requests", tags=["sample-requests"])
api_router.include_router(inquiries.router, prefix="/inquiries", tags=["inquiries"])
api_router.include_router(admin_auth.router, prefix="/admin/auth", tags=["admin-auth"])
api_router.include_router(admin_leads.router, prefix="/admin/leads", tags=["admin-leads"])
api_router.include_router(admin_customers.router, prefix="/admin/customers", tags=["admin-customers"])
