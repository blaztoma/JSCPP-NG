#include <iostream>
#include <vector>
using namespace std;

int main(){vector<int> a={1,2,3};a.erase(a.end()-1);cout<<a.size()<<" "<<a[1];return 0;}
