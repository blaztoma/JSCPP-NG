#include <iostream>
#include <map>
using namespace std;
struct Row{int n=7;};
int main(){map<int,Row> a;cout<<a[1].n;return 0;}
